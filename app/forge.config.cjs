module.exports = {
  outDir: process.env.CANAAN_OUT_DIR || "out",
  hooks: {
    postPackage: async (_config, { outputPaths }) => {
      const { copyFile } = require("node:fs/promises");
      const path = require("node:path");
      for (const output of outputPaths)
        for (const name of ["LISEZ-MOI.txt", "GUIDE-DE-JEU.txt", "TESTER-CANAAN.txt"])
          await copyFile(
            path.join(__dirname, "desktop", name),
            path.join(output, name),
          );
    },
  },
  packagerConfig: {
    name: "Canaan",
    executableName: "Canaan",
    asar: true,
    // Only ship the runtime, never fixtures, reports or development tools.
    ignore: (name) =>
      name !== "" &&
      name !== "/launcher" &&
      !require("./desktop/paths.cjs").LAUNCHER.some((file) => name === "/" + file) &&
      !["/package.json", "/index.html", "/desktop", "/src", "/public"].some(
        (entry) => name === entry || name.startsWith(entry + "/"),
      ),
  },
  makers: [{ name: "@electron-forge/maker-zip", platforms: ["win32"] }],
};
