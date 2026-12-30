"use strict";
const { createHandler: adminHandler } = require("./sign-event-image");
const FOLDERS = Object.freeze({ time: "visitaloja/time/audio", story: "visitaloja/stories/audio", podcast: "visitaloja/podcast/audio" });
function createTimeAudioHandler(options = {}) {
  return async function(req, res) {
    const purpose = req.query?.purpose ?? "time";
    if (!Object.hasOwn(FOLDERS, purpose) || typeof purpose !== "string") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(400).json({error:"Destino de audio no válido."});
    }
    return adminHandler({...options, folder: FOLDERS[purpose],
      usePreset:false, mediaLabel:"audio"})(req, res);
  };
}
module.exports = createTimeAudioHandler();
module.exports.createHandler = createTimeAudioHandler;
