import { html, escapeHtml as esc } from "../dom.js";
import { portraitStyle } from "../../infrastructure/assets.js";
import { DOMAIN_LABELS } from "../presenters.js";
const movementTypes = new Set([
  "assign",
  "draw",
  "discard",
  "exhausted",
  "recall",
  "shuffle",
  "recover",
]);
/** Local visual adapter: domain snapshots drive counters and HP, not animation guesses. */
export class EffectsView {
  constructor(root, announce) {
    this.root = root;
    this.announce = announce;
  }
  card(id) {
    return (
      this.root.querySelector('[data-member-id="' + id + '"]') ??
      this.root.querySelector('[data-card-id="' + id + '"]')
    );
  }
  objective(id) {
    return this.root.querySelector("#objective-" + id);
  }
  zone(id) {
    return id === "hand"
      ? this.root.querySelector(".hand-cards")
      : this.root.querySelector(".pile-" + id);
  }
  reveal() {
    // Objectives are always visible: never pan the fixed play surface.
  }
  highlight(node, kind, cleanups) {
    if (!node) return;
    node.classList.add("is-effect-active", "fx-" + kind);
    cleanups.push(() =>
      node.classList.remove("is-effect-active", "fx-" + kind),
    );
  }
  caption(
    anchor,
    { title, subtitle = "", rows = [] },
    kind,
    cleanups,
    ctx,
    lifetime,
  ) {
    if (!anchor) return;
    if (anchor.matches(".pile")) anchor = anchor.closest(".resources");
    const el = html(
      '<div class="effect-caption effect-' +
        kind +
        '" aria-hidden="true"><div class="effect-caption-title">' +
        esc(title) +
        "</div>" +
        (subtitle
          ? '<div class="effect-caption-subtitle">' + esc(subtitle) + "</div>"
          : "") +
        (rows.length
          ? '<div class="effect-caption-rows">' +
            rows
              .slice(0, 4)
              .map(
                (r) =>
                  '<div class="effect-caption-row">' +
                  (Number.isFinite(r.portrait)
                    ? '<span class="effect-portrait" style="' +
                      portraitStyle(r.portrait) +
                      '"></span>'
                    : "") +
                  "<span>" +
                  esc(r.name) +
                  "</span><b>" +
                  esc(r.value) +
                  "</b></div>",
              )
              .join("") +
            "</div>"
          : "") +
        "</div>",
    );
    // A viewport portal keeps indicators outside card layout and clipping.
    const layer = document.createElement("div");
    layer.className = "event-indicators";
    layer.setAttribute("aria-hidden", "true");
    layer.append(el);
    document.body.append(layer);
    const position = () => {
      const bounds = anchor.getBoundingClientRect();
      const width = Math.min(280, Math.max(0, window.innerWidth - 24));
      el.style.width = width + "px";
      const height = el.offsetHeight;
      el.style.left =
        Math.max(
          12,
          Math.min(
            window.innerWidth - width - 12,
            bounds.left + bounds.width / 2 - width / 2,
          ),
        ) + "px";
      el.style.top =
        Math.max(
          32,
          Math.min(
            window.innerHeight - height - 12,
            bounds.top + bounds.height / 2 - height / 2,
          ),
        ) + "px";
    };
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rise = reduced ? 0 : -18;
    const animation = el.animate(
      [
        { transform: "translateY(0)", opacity: 1, offset: 0 },
        {
          transform: "translateY(" + rise * 0.7 + "px)",
          opacity: 1,
          offset: 0.65,
        },
        { transform: "translateY(" + rise + "px)", opacity: 0, offset: 1 },
      ],
      {
        duration: lifetime / ctx.getSpeed(),
        easing: "ease-out",
        fill: "forwards",
      },
    );
    cleanups.push(() => {
      animation.cancel();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      layer.remove();
    });
  }
  fly(source, destination, ms, ctx, cleanups, index = 0) {
    if (
      !source ||
      !destination ||
      ctx.isSkipping() ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const a = source.getBoundingClientRect(),
      b = destination.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const ghost = (source.querySelector(".pile-back") ?? source).cloneNode(
      true,
    );
    ghost.removeAttribute("id");
    ghost.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.classList.add("motion-ghost");
    Object.assign(ghost.style, {
      left: a.left + "px",
      top: a.top + "px",
      width: a.width + "px",
      height: a.height + "px",
      margin: "0",
    });
    document.body.append(ghost);
    const scale = Math.min(1, Math.max(0.2, b.width / a.width));
    const animation = ghost.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 0.9 },
        {
          transform:
            "translate(" +
            (b.left + b.width / 2 - a.left - a.width / 2) +
            "px," +
            (b.top + b.height / 2 - a.top - a.height / 2) +
            "px) scale(" +
            scale +
            ")",
          opacity: 0.4,
        },
      ],
      {
        duration: ms / ctx.getSpeed(),
        delay: (index * 35) / ctx.getSpeed(),
        easing: "cubic-bezier(.3,.1,.2,1)",
        fill: "forwards",
      },
    );
    cleanups.push(() => {
      animation.cancel();
      ghost.remove();
    });
  }
  pressureBadge(rect, destination, text, ms, ctx, cleanups) {
    if (
      !destination ||
      ctx.isSkipping() ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const end = destination.getBoundingClientRect();
    const badge = document.createElement("span");
    badge.className = "pressure-flight";
    badge.textContent = text;
    badge.setAttribute("aria-hidden", "true");
    Object.assign(badge.style, {
      left: rect.left + rect.width / 2 + "px",
      top: rect.top + rect.height / 2 + "px",
    });
    document.body.append(badge);
    const animation = badge.animate(
      [
        { transform: "translate(-50%,-50%)", opacity: 1 },
        {
          transform:
            "translate(" +
            (end.left + end.width / 2 - rect.left - rect.width / 2) +
            "px," +
            (end.top + end.height / 2 - rect.top - rect.height / 2) +
            "px)",
          opacity: 0.5,
        },
      ],
      {
        duration: ms / ctx.getSpeed(),
        easing: "ease-in-out",
        fill: "forwards",
      },
    );
    cleanups.push(() => {
      animation.cancel();
      badge.remove();
    });
  }
  animateObjective(node, entering, ctx, cleanups, delay = 0) {
    if (!node || ctx.isSkipping()) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = entering
      ? [
          {
            opacity: 0,
            transform: reduced ? "none" : "translateY(18px) scale(.97)",
          },
          { opacity: 1, transform: "none" },
        ]
      : [
          { opacity: 1, transform: "none" },
          {
            opacity: 0,
            transform: reduced ? "none" : "translateY(-20px) scale(.96)",
          },
        ];
    const animation = node.animate(frames, {
      duration: (reduced ? 160 : 380) / ctx.getSpeed(),
      delay: delay / ctx.getSpeed(),
      easing: "cubic-bezier(.2,.7,.2,1)",
      fill: "both",
    });
    cleanups.push(() => animation.cancel());
  }
  async present(ctx) {
    const { event: e, before, commit, signal, wait } = ctx;
    const cleanups = [];
    const sourceId = e.objectiveId ?? e.sourceObjectiveId;
    let anchor = this.objective(sourceId);
    if (!anchor && e.cardId) anchor = this.card(e.cardId);
    anchor ??= this.root.querySelector(".resources");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pause = (ms) => wait(ctx.isSkipping() ? 0 : ms);
    const mark = (kind) => this.highlight(anchor, kind, cleanups);
    const captionLifetime =
      {
        damage: 650,
        boost: 650,
        exhausted: reduced ? 370 : 750,
        recover: 420,
        shuffle: 420,
        power: 240,
        pressure: 550,
        "pressure-change": 580,
        secondary: 620,
        main: 750,
        unlock: 500,
        reward: 520,
        "reset-bonuses": 550,
      }[e.type] ?? 550;
    const show = (data, kind) =>
      this.caption(anchor, data, kind, cleanups, ctx, captionLifetime);
    try {
      if (ctx.isSkipping()) {
        commit();
        return;
      }
      if (
        [
          "damage",
          "boost",
          "pressure",
          "secondary",
          "main",
          "replace",
        ].includes(e.type)
      )
        this.reveal(anchor);
      if (e.type === "damage") {
        mark("source");
        await pause(180);
        if (signal.aborted) return;
        commit();
        anchor = this.objective(e.objectiveId);
        const target = this.card(e.cardId);
        this.highlight(anchor, "damage", cleanups);
        this.highlight(target, "damage-target", cleanups);
        show(
          {
            title: "−" + e.amount + " PV",
            subtitle: e.name,
            rows: [
              {
                name: "Points de vie",
                portrait: e.portrait,
                value: e.before + " → " + e.after,
              },
            ],
          },
          "damage",
        );
        await pause(650);
      } else if (e.type === "boost") {
        this.highlight(this.card(e.cardId), "power", cleanups);
        mark("source");
        await pause(140);
        if (signal.aborted) return;
        commit();
        anchor = this.objective(e.objectiveId);
        mark("boost");
        for (const change of e.changes)
          this.highlight(this.card(change.cardId), "boost-target", cleanups);
        show(
          {
            title: "+" + e.amount + " " + DOMAIN_LABELS[e.domain],
            subtitle: "Renfort pour ce niveau",
            rows: e.changes.map((c) => ({
              ...c,
              value: c.before + " → " + c.after,
            })),
          },
          "boost",
        );
        await pause(650);
      } else if (movementTypes.has(e.type)) {
        let from = e.fromZone ?? (e.type === "assign" ? "hand" : null),
          to = e.toZone ?? (e.type === "assign" ? e.objectiveId : null);
        const ids = e.cardIds ?? (e.cardId ? [e.cardId] : []);
        const destination = this.objective(to) ?? this.zone(to);
        if (destination) this.reveal(destination);
        const sources = ids.map((id) => this.card(id)).filter(Boolean);
        const source = sources[0] ?? this.zone(from) ?? this.objective(from);
        if (e.type === "exhausted") {
          anchor = this.objective(e.objectiveId) ?? source ?? destination;
          mark("exhausted");
          show(
            { title: "Épuisé", subtitle: "Retour au prochain niveau" },
            "exhausted",
          );
          await pause(260);
        }
        if (signal.aborted) return;
        const duration =
          e.type === "draw" ? 170 : e.type === "assign" ? 260 : 380;
        for (const [index, node] of (sources.length
          ? sources.slice(0, 4)
          : [source]
        ).entries())
          this.fly(node, destination, duration, ctx, cleanups, index);
        if (!reduced) await pause(duration);
        if (signal.aborted) return;
        commit();
        anchor =
          this.objective(to) ??
          this.zone(to) ??
          this.root.querySelector(".resources");
        mark(e.type === "exhausted" ? "exhausted" : "arrival");
        if (e.type === "recover")
          show(
            {
              title: ids.length + " cartes récupérées",
              subtitle: "Minions épuisés soignés · pouvoirs prêts",
              rows: e.changes.map((c) => ({
                name: c.name,
                portrait: c.portrait,
                value:
                  c.type === "minion"
                    ? c.beforeHp + " → " + c.afterHp + " PV"
                    : "Prêt",
              })),
            },
            "recover",
          );
        if (e.type === "shuffle")
          show(
            {
              title: "Défausse remélangée",
              subtitle: ids.length + " cartes dans la pioche",
            },
            "shuffle",
          );
        if (e.type === "draw" || e.type === "recall") {
          const card = this.card(e.cardId);
          const row = this.zone("hand");
          if (card && row) {
            const bounds = card.getBoundingClientRect(),
              viewport = row.getBoundingClientRect();
            if (bounds.left < viewport.left || bounds.right > viewport.right)
              row.scrollLeft +=
                bounds.left -
                viewport.left -
                (row.clientWidth - bounds.width) / 2;
          }
        }
        await pause(e.type === "recover" || e.type === "shuffle" ? 420 : 110);
      } else if (e.type === "power") {
        mark("power");
        show({ title: "Pouvoir activé", subtitle: e.message }, "power");
        await pause(240);
        commit();
      } else if (e.type === "pressure") {
        mark("pressure");
        show(
          {
            title: "Pression +" + e.amount + " active",
            subtitle: "Sur le principal au tour suivant",
          },
          "pressure",
        );
        await pause(300);
        if (signal.aborted) return;
        const sourceRect = anchor.getBoundingClientRect();
        const mainTarget = this.objective("main");
        this.reveal(mainTarget);
        this.highlight(mainTarget, "pressure", cleanups);
        this.pressureBadge(
          sourceRect,
          mainTarget,
          "+" + e.amount + " pression",
          250,
          ctx,
          cleanups,
        );
        await pause(250);
        commit();
      } else if (e.type === "pressure-change") {
        commit();
        anchor = this.objective("main");
        this.reveal(anchor);
        mark("pressure");
        show(
          {
            title: e.after < e.before ? "Pression levée" : "Pression appliquée",
            subtitle: "Seuil " + e.before + " → " + e.after,
          },
          "pressure",
        );
        await pause(580);
      } else if (e.type === "secondary" || e.type === "main") {
        commit();
        anchor = this.objective(e.objectiveId);
        mark("success");
        show(
          {
            title:
              e.type === "main" ? "La route est ouverte" : "Objectif accompli",
            subtitle: e.title ?? e.message,
          },
          "success",
        );
        await pause(e.type === "main" ? 750 : 620);
      } else if (e.type === "replace") {
        this.reveal(anchor);
        this.animateObjective(anchor, false, ctx, cleanups);
        await pause(reduced ? 160 : 380);
        if (signal.aborted) return;
        commit();
        anchor = this.objective(e.objectiveId);
        this.animateObjective(anchor, true, ctx, cleanups);
        await pause(reduced ? 160 : 380);
      } else if (e.type === "unlock") {
        commit();
        anchor = this.objective("main");
        this.reveal(anchor);
        mark("success");
        show(
          {
            title: "Principal débloqué",
            subtitle: "Quota de secondaires atteint",
          },
          "success",
        );
        await pause(500);
      } else if (e.type === "reward" && e.choice === "draw") {
        commit();
        anchor =
          this.root.querySelector(".hand-panel") ??
          this.root.querySelector(".resources");
        show(
          { title: "+1 carte", subtitle: "Récompense de l’objectif" },
          "reward",
        );
        await pause(520);
      } else if (e.type === "reward" && e.choice === "reduce-main") {
        commit();
        anchor = this.objective("main");
        this.reveal(anchor);
        mark("success");
        show(
          {
            title: "Principal −" + e.amount,
            subtitle: "Seuil " + e.before + " → " + e.after,
          },
          "reward",
        );
        await pause(520);
      } else if (e.type === "reset-bonuses") {
        commit();
        anchor = this.root.querySelector(".main-objective");
        this.reveal(anchor);
        mark("arrival");
        show(
          {
            title: "Renforts du niveau terminés",
            subtitle: "Les domaines retrouvent leurs valeurs initiales.",
          },
          "reset",
        );
        await pause(550);
      } else if (e.type === "level") {
        if (before.level !== e.level) {
          for (const node of this.root.querySelectorAll(".objective"))
            this.animateObjective(node, false, ctx, cleanups);
          await pause(reduced ? 160 : 380);
          if (signal.aborted) return;
        }
        commit();
        const objectives = [...this.root.querySelectorAll(".objective")];
        for (const [index, node] of objectives.entries())
          this.animateObjective(
            node,
            true,
            ctx,
            cleanups,
            index * (reduced ? 100 : 220),
          );
        await pause(
          (reduced ? 160 : 380) +
            Math.max(0, objectives.length - 1) * (reduced ? 100 : 220),
        );
      } else if (e.type === "turn") {
        commit();
        anchor = this.root.querySelector(".header-status");
        mark("arrival");
        await pause(220);
      } else if (e.type === "victory" || e.type === "defeat") {
        commit();
        anchor = this.root.querySelector(".board");
        mark(e.type === "victory" ? "success" : "exhausted");
        await pause(550);
      } else {
        commit();
        await pause(60);
      }
      if (
        !signal.aborted &&
        !["replace", "discard", "turn", "power"].includes(e.type)
      )
        this.announce(e.message);
    } finally {
      for (const cleanup of cleanups) cleanup();
    }
  }
}
