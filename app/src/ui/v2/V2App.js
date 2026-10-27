import { EndScreen } from "./EndScreen.js";
import { HealthBar } from "./HealthBar.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { resolveRunSeed } from "../../application/v2/runSeed.js";
import { JOURNEY_STAGES } from "../../content/v2/journey.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { CaravanSelection } from "./CaravanSelection.js";
import { JourneySession as RegionSession } from "../../application/v2/JourneySession.js";
import { newlyReadyObjectives } from "../../application/v2/readiness.js";
import { RouteScreen, CampScreen } from "./JourneyScreens.js";
import { RegionSaveStore } from "../../infrastructure/RegionSaveStore.js";
import { ResolutionDirector } from "../../application/ResolutionDirector.js";
import { AudioManager } from "../../infrastructure/audio/AudioManager.js";
import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { Dialog } from "../components/Dialog.js";
import { AudioSettings } from "../components/AudioSettings.js";
import { RegionBoard } from "./RegionBoard.js";
import { RegionHand } from "./RegionHand.js";
import { CardChoices, hasCardChoices } from "./CardChoices.js";
import {
  canTargetObjective,
  canPlayGlobalPower,
  isGlobalPower,
} from "./dragTargets.js";
import { RegionResources } from "./RegionResources.js";
import { RegionEffects } from "./RegionEffects.js";
import { domainValue, minimumPowerCost } from "../../domain/v2/modifiers.js";
import { TacticalChoices } from "./TacticalChoices.js";
import { illustrationUrl, cardIllustrationKey, objectiveIllustrationKey } from "../../infrastructure/illustrations.js";
import { pressureLines, nextPressure } from "./pressure.js";
import { findCard } from "../../domain/v2/zones.js";
import {
  eventText,
  powerText,
  talentLabels,
  conditionText,
  score,
  labels,
} from "./presenters.js";
export class V2App {
  constructor(root) {
    this.root = root;
    this.session = new RegionSession({ seed: 42 });
    this.saveStore = new RegionSaveStore(undefined, "canaan.v2.journey-save");
    const stored = this.saveStore.read();
    this.savedRun = null;
    this.saveProblem = stored.error;
    if (stored.save) {
      try {
        const probe = new RegionSession();
        const state = probe.restore(stored.save);
        if (
          ["playing", "awaiting-choice", "camp", "route-choice"].includes(
            state.phase,
          )
        ) {
          this.savedRun = stored.save;
          this.savedSummary = `${getCaravan(state.banner).name} · ${DIFFICULTIES[stored.save.options.difficulty ?? "normal"].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${state.phase === "camp" ? "Camp" : state.phase === "route-choice" ? "Trajet" : "Tour " + state.turn}`;
        }
      } catch (error) {
        this.saveProblem = error.message + " Le fichier local est conservé.";
      }
    }
    this.audio = new AudioManager();
    this.dialog = new Dialog();
    this.selected = null;
    this.dragged = null;
    this.busy = false;
    this.screen = "menu";
    this.banner = "builders";
    this.difficulty = "normal";
    this.seedInput = "";
    this.generation = 0;
    this.announcer = html(
      '<div class="sr-only" role="status" aria-live="polite"></div>',
    );
    document.body.append(this.announcer);
    this.visual = new RegionEffects(root, (text) => {
      this.announcer.textContent = text;
    });
    this.director = new ResolutionDirector({
      render: (s, e) => {
        const becameReady =
          e &&
          !this.director.skipping &&
          newlyReadyObjectives(this.display, s, this.session.engine.evaluate)
            .length > 0;
        this.display = s;
        this.render(s);
        if (becameReady) this.audio.play("ready");
        if (e && !this.director.skipping)
          this.audio.playEvents([
            {
              ...e,
              type:
                {
                  assigned: "assign",
                  "power-played": "power",
                  heal: "recover",
                  shielded: "recover",
                  protected: "recover",
                  intercepted: "recover",
                  burned: "damage",
                  supplies: "reward",
                  preparation: "unlock",
                  "objective-completed": "secondary",
                  "region-completed": "main",
                  "voyage-completed": "victory",
                  "turn-started": "turn",
                  equipped: "boost",
                  recruited: "reward",
                  "support-gained": "reward",
                }[e.type] ?? e.type,
            },
          ]);
      },
      present: (ctx) => this.visual.present(ctx),
    });
    try {
      this.director.setSpeed(
        Number(localStorage.getItem("canaan.animation-speed")),
      );
    } catch {}
    this.onVisibility = () => {
      this.audio.setHidden(document.hidden);
      if (document.hidden) {
        this.audio.stopEffects();
        this.director.finish();
      }
    };
    this.onKey = (e) => {
      if (
        this.screen !== "game" ||
        this.session.getState().phase !== "playing" ||
        this.busy ||
        this.dialog.element.open ||
        e.target.closest("input,select,textarea")
      )
        return;
      if (e.key === "Escape") {
        this.selected = null;
        this.render(this.display);
      }
      if (/^[1-5]$/.test(e.key) && this.selected) {
        e.preventDefault();
        const o = this.display.objectives[Number(e.key) - 1];
        if (o) this.assign(o.id);
      }
    };
    document.addEventListener("visibilitychange", this.onVisibility);
    document.addEventListener("keydown", this.onKey);
    this.audio.setMenu(true);
    this.renderMenu();
  }
  cancel() {
    this.reviewingDecision = false;
    this.generation++;
    this.director.cancel();
    this.audio.stopEffects();
    this.busy = false;
    this.dialog.close();
  }
  start(replace = false) {
    if (!replace && (this.savedRun || this.saveProblem)) {
      const el = html(
        '<section><h2>Commencer une nouvelle expédition ?</h2><p>La nouvelle partie remplacera l’emplacement actif. Une sauvegarde issue d’une ancienne version des règles sera conservée séparément, sans conversion.</p><div class="dialog-actions"><button class="primary-button" data-replace>Commencer et remplacer</button><button class="secondary-button" data-cancel>Annuler</button></div></section>',
      );
      el.querySelector("[data-replace]").onclick = () => this.start(true);
      el.querySelector("[data-cancel]").onclick = () => this.dialog.close();
      this.dialog.open("replace-save", el);
      return;
    }
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(false);
    this.screen = "game";
    this.selected = null;
    const state = this.session.restart({
      seed: resolveRunSeed(this.seedInput),
      banner: this.banner,
      difficulty: this.difficulty,
    });
    this.saveCurrent();
    this.display = state;
    void this.present(state, [{ type: "region-started", snapshot: state }]);
  }
  saveCurrent() {
    const save = this.session.exportSave();
    const state = this.session.getState();
    if (!this.saveStore.write(save)) {
      if (!this.saveWarningShown)
        this.notice(
          "Sauvegarde locale impossible. Gardez cet onglet ouvert pour poursuivre la partie.",
        );
      this.saveWarningShown = true;
      return;
    }
    this.saveWarningShown = false;
    this.saveProblem = null;
    this.savedRun = [
      "playing",
      "awaiting-choice",
      "camp",
      "route-choice",
    ].includes(state.phase)
      ? save
      : null;
    this.savedSummary = `${getCaravan(state.banner).name} · ${DIFFICULTIES[this.session.options.difficulty].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${state.phase === "camp" ? "Camp" : state.phase === "route-choice" ? "Trajet" : "Tour " + state.turn}`;
  }
  resume() {
    if (!this.savedRun) return;
    let state;
    try {
      state = this.session.restore(this.savedRun);
    } catch (error) {
      this.notice(error.message);
      return;
    }
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(false);
    this.screen = "game";
    this.banner = state.banner;
    this.difficulty = this.session.options.difficulty;
    this.selected = null;
    this.display = state;
    this.render(state);
    this.showDecision(state);
  }
  async present(state, events) {
    const token = ++this.generation;
    this.busy = true;
    this.render(this.display);
    try {
      await this.director.play(this.display, state, events);
    } catch (error) {
      console.error(error);
      this.notice("La présentation a été interrompue.");
    } finally {
      if (token === this.generation) {
        this.busy = false;
        this.display = state;
        this.render(state);
        this.showDecision(state);
      }
    }
  }
  send(command) {
    if (this.busy) return;
    this.audio.unlock();
    const result = this.session.send(command);
    if (result.error) {
      this.audio.play("invalid");
      this.notice(result.error);
      return;
    }
    this.selected = null;
    this.dialog.close();
    // The domain has already committed; persist before any visual playback.
    this.saveCurrent();
    void this.present(result.state, result.events);
  }
  select(id) {
    if (this.busy) return;
    const state = this.session.getState(),
      card = state.zones.hand.find((c) => c.id === id);
    if (!card) return;
    if (state.phase !== "playing") {
      this.inspect(card);
      return;
    }
    this.audio.unlock();
    if (card.type === "power" && state.resources.command < minimumPowerCost(state, card)) {
      this.notice("Commandement insuffisant.");
      return;
    }
    if (isGlobalPower(card)) {
      this.selected = this.selected === id ? null : id;
      this.root.querySelectorAll("[data-card-id]").forEach((el) => {
        const active = el.dataset.cardId === this.selected;
        el.classList.toggle("is-selected", active);
        el.setAttribute("aria-pressed", String(active));
      });
      this.root.querySelectorAll(".objective-target").forEach((el) => {
        el.disabled = true;
      });
      this.audio.play(this.selected ? "select" : "cancel");
      return;
    }
    this.selected = this.selected === id ? null : id;
    this.audio.play(this.selected ? "select" : "cancel");
    this.render(this.display);
    document.getElementById("v2-card-" + id)?.focus({ preventScroll: true });
  }
  playGlobal(id) {
    if (this.busy) return;
    const state = this.session.getState(),
      card = state.zones.hand.find((c) => c.id === id);
    if (!canPlayGlobalPower(state, card)) {
      if (state.phase === "playing")
        this.notice("Ce pouvoir n’est pas disponible.");
      return;
    }
    this.dragged = null;
    this.send({ type: "PLAY_POWER", cardId: id });
  }
  assign(objectiveId, dragged) {
    const id = dragged ?? this.selected,
      card = this.session.getState().zones.hand.find((c) => c.id === id);
    if (!card) return;
    this.dragged = null;
    this.send({
      type: card.type === "power" ? "PLAY_POWER" : "ASSIGN",
      cardId: id,
      objectiveId,
    });
  }
  endTurn() {
    if (this.busy) return;
    this.send({ type: "END_TURN" });
  }
  showDecision(s) {
    if (s.decision?.options.some((o) => o.approach || o.domain || o.objectivePreview)) {
      this.openDecision(s, TacticalChoices(s.decision, (optionId) => this.send({ type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId })));
      return;
    }
    if (s.phase !== "awaiting-choice" || !s.decision) return;
    if (hasCardChoices(s, s.decision)) {
      this.openDecision(
        s,
        CardChoices(s, s.decision, (optionId) =>
          this.send({
            type: "CHOOSE_DECISION",
            decisionId: s.decision.id,
            optionId,
          }),
        ),
      );
      return;
    }
    const d = s.decision,
      el = html(
        '<section><p class="eyebrow">À vous de choisir</p><h2>' +
          esc(d.title) +
          '</h2><div class="v2-options">' +
          d.options
            .map(
              (o) =>
                '<button class="choice-inline" data-option="' +
                esc(o.id) +
                '">' +
                esc(o.label ?? o.id) +
                "</button>",
            )
            .join("") +
          "</div></section>",
      );
    el.querySelectorAll("[data-option]").forEach(
      (b) =>
        (b.onclick = () =>
          this.send({
            type: "CHOOSE_DECISION",
            decisionId: d.id,
            optionId: b.dataset.option,
          })),
    );
    this.openDecision(s, el);
  }
  openDecision(s, content) {
    this.reviewingDecision = false;
    const tools = html(
      '<div class="decision-tools"><button class="secondary-button" data-board>Consulter le plateau</button>' +
        (s.decision.canSkip && !s.decision.options.some((o) => o.id === "skip")
          ? '<button class="quiet-button" data-ignore>' + (s.decision.options.some((o) => o.approach) ? "Annuler l’affectation" : "Ignorer") + '</button>'
          : "") +
        "</div>",
    );
    tools.querySelector("[data-board]").onclick = () => {
      this.reviewingDecision = true;
      this.dialog.close();
      this.render(this.session.getState());
    };
    tools
      .querySelector("[data-ignore]")
      ?.addEventListener("click", () =>
        this.send({ type: "SKIP_REWARD", decisionId: s.decision.id }),
      );
    content.append(tools);
    this.dialog.open(s.decision.id, content, { required: true });
  }
  settings() {
    if (this.busy) return;
    this.audio.unlock();
    const controls = AudioSettings(this.audio, () => this.dialog.close(), {
      speed: this.director.speed,
      onSpeed: (value) => {
        this.director.setSpeed(value);
        try {
          localStorage.setItem("canaan.animation-speed", String(value));
        } catch {}
      },
    });
    if (this.screen === "game" || this.screen === "route-map") {
      const options = this.session.options;
      controls.append(
        html(
          '<p class="expedition-info">' +
            esc(DIFFICULTIES[options.difficulty].label) +
            " · Graine " +
            options.seed +
            "</p>",
        ),
      );
    }
    this.dialog.open("settings", controls);
  }
  inspect(card) {
    if (card.type === "power") {
      this.textDialog("inspect-power-" + card.id, card.name, [
        powerText(card),
        card.commandCost + " commandement",
        card.exhaustOnUse
          ? "Épuisé après usage pour cette région."
          : "Défaussé après usage.",
      ], cardIllustrationKey(card));
      return;
    }
    const state = this.session.getState(),
      location = findCard(state, card.id),
      objective = state.objectives.find((o) => o.id === location?.objectiveId);
    const el = html(
      "<section><h2>" +
        esc(card.name) +
        "</h2><p>" +
        card.hp +
        "/" +
        card.maxHp +
        " PV</p><p>" +
        esc(
          ["guerre", "science", "travail"]
            .map(
              (d) => labels[d] + " : " + domainValue(state, card, d, objective),
            )
            .join(" · "),
        ) +
        "</p><p>" +
        esc(talentLabels[card.talent] ?? "") +
        "</p><p>" +
        esc(
          card.equipment
            ? "Équipement : +" +
                card.equipment.amount +
                " " +
                card.equipment.domain
            : "",
        ) +
        '</p><button class="primary-button">Reprendre</button></section>',
    );
    el.querySelector("button").onclick = () => this.dialog.close();
    const art = illustrationUrl(cardIllustrationKey(card));
    if (art) el.querySelector('h2').after(html(`<img class="detail-illustration detail-portrait" src="${art}" alt="" width="150" height="150">`));
    el.querySelector("p").replaceWith(HealthBar(card));
    this.dialog.open("member-" + card.id, el);
  }
  list(zone) {
    const s = this.session.getState();
    const cards = s.zones[zone];
    this.textDialog(
      "zone-" + zone,
      {
        deck: "Pioche",
        discard: "Défausse",
        exhausted: "Épuisés",
        burned: "Membres perdus",
      }[zone],
      cards.map(
        (c) =>
          c.name +
          (c.type === "minion" ? " · " + c.hp + "/" + c.maxHp + " PV" : ""),
      ),
    );
  }
  textDialog(id, title, lines, artKey) {
    const el = html(
      "<section><h2>" +
        esc(title) +
        '</h2><ul class="v2-detail-list">' +
        lines.map((t) => "<li>" + esc(t) + "</li>").join("") +
        '</ul><button class="primary-button">Reprendre</button></section>',
    );
    const art = illustrationUrl(artKey);
    if (art) el.querySelector('h2').after(html(`<img class="detail-illustration" src="${art}" alt="" width="360" height="160">`));
    el.querySelector("button").onclick = () => this.dialog.close();
    this.dialog.open(id, el);
  }
  rules() {
    this.textDialog("rules", "Traverser les salines", [
      "Certains lieux proposent deux approches : au premier membre déposé, choisir une méthode et son éventuel coût. Annuler l’affectation laisse le membre en main ; après validation, méthode et affectation sont irréversibles.",
      "Les échéances régionales sont annoncées pour les fins de tours 3 et 5. Elles surviennent après les réussites, uniquement si la région n’est pas quittée. Certains lieux portent aussi une menace ponctuelle, même vides.",
      "Diversion et les protections de lieu couvrent les menaces locales, jamais la pression du principal, les échéances régionales ou la famine. Les coûts de blessure d’un raccourci sont payés à sa réussite, avant ses gains.",
      "Marche forcée donne +3 au total d’un domaine sur un objectif pour ce tour contre 1 vivre ; Présages ordonne la pioche ; Travail de nuit avance une tenue au prix d’une blessure ; Préparatifs minutieux réduit un seuil d’un lieu vide sans approche.",
      "Le principal indique les deux préparatifs requis et le seuil d’influence de la région. Les préparatifs autorisés peuvent varier selon le trajet.",
      "Sélectionnez un membre puis son objectif. Les affectations sont irréversibles. Les pouvoirs coûtent du commandement, renouvelé à chaque tour.",
      "Glissez un membre sur un objectif, ou sélectionnez-le puis cliquez sur cet objectif. Pour un pouvoir ciblé : clic puis objectif, ou glisser-déposer. Pour un pouvoir global : double-clic ou dépôt sur le plateau. Échap annule la sélection ou le déplacement en cours, jamais une affectation validée.",
      "Les refuges et convois proposent une recrue parmi deux ou trois cartes selon la région. Vous pouvez refuser ou consulter le plateau. Recrues et pouvoirs gagnés rejoignent la défausse, pas immédiatement la main.",
      "Les lieux indiquent leurs récompenses et leurs menaces. Les réussites et leurs récompenses se résolvent avant les menaces restantes.",
      "La résolution suit le plateau de gauche à droite. Un groupe victorieux rejoint la défausse ; la main restante est ensuite défaussée puis repiochée à cinq. Les récupérations obtenues pendant la résolution s’ajoutent après ce renouvellement.",
      "À chaque tour où vous ne quittez pas la région, le principal inflige une blessure à un membre aléatoire vivant de la caravane. Les blessures persistent ; un membre à 0 PV est épuisé jusqu’à la prochaine région.",
      "Un tour sans départ consomme un vivre. À court de vivres, la famine tue 1, puis 2, puis 4 membres, etc. Aucun avertissement : les pertes sont définitives pour le voyage. Un repas ne remet pas le compteur à zéro.",
      "La famine prend les membres dans la pioche, la défausse, les épuisés, la main puis les objectifs. Les pouvoirs sont épargnés.",
      "Deux réussites simultanées donnent un commandement supplémentaire au prochain tour. Un nouveau lieu ne menace pas pendant son tour d’arrivée.",
      "Traversez les Salines, les Marais ou le Défilé, l’Oasis ou la Cité ensevelie, les Hauts plateaux puis Canaan. Le trajet est consultable pendant la partie.",
      `Entre les régions : +${DIFFICULTIES[this.difficulty].supplies} vivres (plafond 12), retour des épuisés à 1 PV et ${DIFFICULTIES[this.difficulty].healing} soins à répartir. Les équipements restent, les renforcements expirent. La famine est remise à zéro à l’entrée de la région suivante ; les morts restent perdus.`,
      getCaravan(this.banner).name + " : " + getCaravan(this.banner).bonus,
    ]);
  }
  notice(text) {
    this.announcer.textContent = text;
    document.querySelector(".v2-notice")?.remove();
    clearTimeout(this.noticeTimer);
    const el = html(
      '<div class="v2-notice" role="alert">' + esc(text) + "</div>",
    );
    document.body.append(el);
    this.noticeTimer = setTimeout(() => el.remove(), 4000);
  }
  renderMenu() {
    this.root.className = "screen-menu";
    this.root.replaceChildren(
      html(
        '<main class="menu"><div class="menu-header"><span>UNE EXPÉDITION TACTIQUE</span><button class="quiet-button" data-settings>Paramètres</button></div><section class="menu-copy"><p class="eyebrow">Le bronze et le sel</p><h1>CANAAN</h1><h2>Forgez votre chemin.</h2><p>Préparez la route, nourrissez votre caravane.<br>Chaque engagement est définitif.</p><div class="menu-actions"><button class="primary-button" data-start>Commencer l’expédition →</button><button class="quiet-button" data-music>Écouter la musique du menu</button></div></section><footer class="menu-footer"><span>Cinq étapes · Quatre parcours · Version d’essai</span><a href="/">Version précédente</a></footer></main>',
      ),
    );
    if (this.savedRun) {
      const resume = html(
        '<button class="primary-button" data-resume>Continuer l’expédition<small class="resume-summary">' +
          esc(this.savedSummary) +
          "</small></button>",
      );
      resume.onclick = () => this.resume();
      this.root.querySelector(".menu-actions").prepend(resume);
      this.root.querySelector("[data-start]").textContent =
        "Nouvelle expédition →";
      this.root.querySelector("[data-start]").className = "quiet-button";
    }
    if (this.saveProblem)
      this.root
        .querySelector(".menu-actions")
        .append(
          html(
            '<p class="save-status" role="status">' +
              esc(this.saveProblem) +
              "</p>",
          ),
        );
    this.root.querySelector("[data-start]").onclick = () =>
      this.chooseCaravan();
    const tools = html('<div class="menu-tools"></div>');
    const music = this.root.querySelector("[data-music]");
    music.innerHTML = icon("music");
    music.classList.add("menu-music-icon");
    music.setAttribute("aria-label", "Écouter la musique du menu");
    music.title = "Écouter la musique du menu";
    tools.append(music, this.root.querySelector("[data-settings]"));
    this.root.querySelector(".menu-header").append(tools);
    this.root.querySelector("[data-settings]").onclick = () => this.settings();
    music.onclick = () => this.audio.unlock();
  }

  chooseCaravan() {
    this.seedInput = "";
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(true);
    this.screen = "caravan";
    this.selected = null;
    this.renderSelection();
    this.root.querySelector("h1")?.focus({ preventScroll: true });
  }
  renderSelection() {
    this.root.className = "screen-menu";
    this.root.replaceChildren(
      CaravanSelection({
        selected: this.banner,
        difficulty: this.difficulty,
        seed: this.seedInput,
        onDifficulty: (id) => {
          this.difficulty = id;
        },
        onSeed: (value) => {
          this.seedInput = value;
        },
        onSelect: (id) => {
          this.banner = id;
          this.audio.play("select");
        },
        onStart: () => this.start(),
        onBack: () => this.menu(),
        onSettings: () => this.settings(),
      }),
    );
  }
  render(s) {
    if (this.screen === "caravan") {
      this.renderSelection();
      return;
    }
    if (this.screen !== "game" && this.screen !== "route-map") {
      this.renderMenu();
      return;
    }
    if (this.screen === "route-map" || s.phase === "route-choice") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        RouteScreen(s, {
          choosing: s.phase === "route-choice",
          busy: this.busy,
          onChoose: (regionId) => this.send({ type: "CHOOSE_ROUTE", regionId }),
          onBack: () => {
            if (s.phase === "route-choice") this.menu();
            else {
              this.screen = "game";
              this.render(s);
            }
          },
          onSettings: () => this.settings(),
        }),
      );
      return;
    }
    if (s.phase === "camp") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        CampScreen(s, {
          busy: this.busy,
          page: this.campPage ?? 0,
          onPage: (page) => {
            this.campPage = page;
            this.render(s);
          },
          onHeal: (cardId) => this.send({ type: "CAMP_HEAL", cardId }),
          onLeave: () => this.send({ type: "LEAVE_CAMP" }),
          onMenu: () => this.menu(),
          onSettings: () => this.settings(),
        }),
      );
      return;
    }
    if (!this.busy && ["lost", "won"].includes(s.phase)) {
      this.audio.setFinished();
      const won = s.phase === "won";
      this.root.className = "screen-menu";
      const options = this.session.options;
      this.root.replaceChildren(
        EndScreen(s, options, {
          onNew: () => this.chooseCaravan(),
          onMenu: () => this.menu(),
          onReplay: () => {
            this.banner = s.banner;
            this.difficulty = options.difficulty;
            this.seedInput = String(options.seed);
            this.start(true);
          },
          onObjective: (o) => {
            const prep = o.condition.rules?.find(
              (r) => r.type === "preparations",
            );
            this.textDialog("result-objective-" + o.id, o.title, [
              score(s, o).text,
              conditionText(o.condition, o),
              ...(prep
                ? [
                    "Préparatifs utiles obtenus : " +
                      (s.region.preparations
                        .filter((t) => prep.tags.includes(t))
                        .map((t) => labels[t])
                        .join(", ") || "aucun"),
                    "Voies encore possibles : " +
                      (prep.tags
                        .filter((t) => !s.region.preparations.includes(t))
                        .map((t) => labels[t])
                        .join(", ") || "aucune"),
                  ]
                : []),
              o.attached.length
                ? "Membres engagés : " +
                  o.attached
                    .map((c) => c.name + " (" + c.hp + " PV)")
                    .join(", ")
                : "Aucun membre engagé.",
              o.threatLabel ?? "",
            ]);
          },
          onExport: (report) => {
            const blob = new Blob(
              [
                JSON.stringify(
                  { report, save: this.session.exportSave() },
                  null,
                  2,
                ),
              ],
              { type: "application/json" },
            );
            const url = URL.createObjectURL(blob),
              link = document.createElement("a");
            link.href = url;
            link.download =
              "canaan-" + options.seed + "-" + options.difficulty + ".json";
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          },
        }),
      );
      return;
    }
    const scroll = this.root.querySelector(".hand-cards")?.scrollLeft ?? 0;
    this.root.className = "screen-game";
    const shell = html(
      '<div class="game-shell v2-shell" data-resolving="' +
        this.busy +
        '"><header class="game-header"><button class="wordmark" data-menu>CANAAN<small>LE BRONZE ET LE SEL</small></button><div class="v2-region-heading">' +
        esc(s.region.name) +
        " <small>" +
        getCaravan(this.banner).name +
        (nextPressure(s) ? " · événement T" + nextPressure(s).turn : "") +
        '</small></div><div class="header-status">Région ' +
        s.region.index +
        "/" +
        JOURNEY_STAGES +
        " · Tour " +
        s.turn +
        '</div><nav><button class="quiet-button" data-route>Trajet</button><button class="quiet-button" data-rules>Règles</button><button class="quiet-button" data-settings>Paramètres</button></nav></header><main class="game-layout"><div class="board-slot"></div><div class="hand-slot"></div><div class="resources-slot"></div></main><footer class="game-footer"><span>1–5 : objectifs · Échap : annuler la sélection</span><span>' +
        esc(DIFFICULTIES[this.session.options.difficulty].label) +
        " · Graine " +
        this.session.options.seed +
        " · Affectations irréversibles</span></footer></div>",
    );
    shell.querySelector(".board-slot").append(
      RegionBoard(s, this.session.engine, {
        selected: this.selected,
        onAssign: (id, drag) => this.assign(id, drag),
        onInspect: (c) => this.inspect(c),
        onPay: (id) => this.send({ type: "PAY_OBJECTIVE", objectiveId: id }),
        onDragPreview: () => this.dragged,
        onGlobalDrop: (id) => this.playGlobal(id),
        onDetails: (o) =>
          this.textDialog("objective-info-" + o.id, o.title, [
            score(this.display, o).text,
            conditionText(o.condition, o),
            o.rewardLabel ?? conditionText(o.condition, o),
            o.threatLabel ?? "Aucune menace locale.",
            "Les affectations sont irréversibles.",
            ...(o.approaches ? o.approaches.map((a) => `${a.name} : ${conditionText(a.condition, o)}${a.suppliesCost ? ` · payer ${a.suppliesCost} vivre` : ""} · ${a.rewardLabel}`) : []),
            ...(o.alarm ? [`${o.alarm.label} · fin du tour ${o.bornTurn + o.alarm.after}${o.alarmFired ? " (déjà survenue)" : ""}`] : []),
            ...(o.ward ? ["La prochaine menace locale est protégée."] : []),
            ...(o.divertedTurn === s.turn ? ["Diversion : menaces locales annulées ce tour."] : []),
            ...(o.kind === "main" ? pressureLines(s) : []),
          ], objectiveIllustrationKey(s.region.id, o)),
      }),
    );
    shell.querySelector(".hand-slot").append(
      RegionHand(s, {
        selected: this.selected,
        onSelect: (id) => this.select(id),
        onPlayGlobal: (id) => this.playGlobal(id),
        onDropObjective: (objectiveId, cardId) => this.assign(objectiveId, cardId),
        onDrag: (id) => {
          this.dragged = id;
          const card = s.zones.hand.find((c) => c.id === id);
          const board = this.root.querySelector(".board");
          board?.classList.toggle(
            "is-global-drop-target",
            canPlayGlobalPower(s, card),
          );
          if (!id) board?.classList.remove("is-global-over");
          for (const objective of s.objectives) {
            const el = this.root.querySelector("#objective-" + objective.id);
            el?.classList.toggle(
              "is-drop-target",
              canTargetObjective(s, card, objective),
            );
            if (!id) el?.classList.remove("is-over");
          }
        },
      }),
    );
    shell.querySelector(".resources-slot").append(
      RegionResources(s, {
        onPressure: () => this.textDialog("pressure", "Dangers de la région", pressureLines(s)),
        onEnd: () => this.endTurn(),
        onZone: (zone) => this.list(zone),
        onLog: () =>
          this.textDialog(
            "log",
            "Journal du voyage",
            s.log.map((e) => eventText(e, s) || e.type),
          ),
      }),
    );
    shell.querySelector("[data-menu]").onclick = () => this.menu();
    shell.querySelector("[data-route]").onclick = () => {
      this.screen = "route-map";
      this.render(s);
    };
    shell.querySelector("[data-route]").disabled = this.busy;
    shell.querySelector("[data-settings]").onclick = () => this.settings();
    shell.querySelector("[data-rules]").onclick = () => this.rules();
    const locked =
      this.busy || (s.phase !== "playing" && !this.reviewingDecision);
    shell.querySelector(".board-slot").inert = locked;
    shell.querySelector(".hand-slot").inert = locked;
    shell.querySelector(".resources-slot").inert = locked;
    shell.querySelector(".end-turn").disabled =
      this.busy || s.phase !== "playing";
    shell.querySelector("[data-settings]").disabled = this.busy;
    shell.querySelector("[data-rules]").disabled = this.busy;
    if (this.reviewingDecision && s.decision) {
      const review = html(
        '<div class="decision-review" role="status"><span>Consultation du plateau · choix en attente</span><button class="primary-button">Revenir au choix</button></div>',
      );
      review.querySelector("button").onclick = () => {
        this.reviewingDecision = false;
        this.render(this.session.getState());
        this.showDecision(this.session.getState());
      };
      shell.querySelector("nav").replaceChildren(review);
    }
    this.root.replaceChildren(shell);
    this.root.querySelector(".hand-cards").scrollLeft = scroll;
  }
  menu() {
    this.cancel();
    this.screen = "menu";
    this.selected = null;
    this.audio.setMenu(true);
    this.renderMenu();
  }
  destroy() {
    this.cancel();
    this.audio.destroy();
    this.dialog.destroy();
    this.announcer.remove();
    clearTimeout(this.noticeTimer);
    document.querySelector(".v2-notice")?.remove();
    document.removeEventListener("visibilitychange", this.onVisibility);
    document.removeEventListener("keydown", this.onKey);
  }
}
