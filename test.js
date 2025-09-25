// @todo add real tests
import { parseMediaInfo } from "./index.js";


const tests = {
    "The.Simpsons.S01E01.HDTV.x264-LOL.mp4": {
        title: "The Simpsons",
        season: 1,
        episode: 1,
        quality: "HDTV",
        codec: "x264",
        group: "LOL"
    },
    "The Narcotic Operation (2025) - S01E01 - TBA [WEBDL-1080p][AAC 2.0][h264]-DUSKLiGHT.mkv": {
        title: "The Narcotic Operation",
        year: 2025,
        season: 1,
        episode: 1,
        quality: "1080p",
        codec: "h264",
        group: "DUSKLiGHT"
    },
    "The.Smurfs.2011.1080p.BluRay.x264-OFT.mkv": {},
    "Marvel Zombies (2025) - S01E04 - Episode 4 [HDTV-1080p][AC3 5.1][x265]-ELiTE.mkv": {},

    "Love Island Games (2023) - S02E08 - Episode 8 [WEBDL-720p][EAC3 2.0][h264]-Kitsune.mkv": {},
    "The Real Housewives of Salt Lake City (2020) - S06E02 - Law and Out of Order [WEBDL-1080p][EAC3 2.0][h264]-FLUX.mkv": {},
    "Tehran.Taboo.2017.1080p.AMZN.WEB-DL.DDP5.1.H.264-NTG[SN].mkv": {},
}
function matchObject(obj1, obj2) {
    return Object.keys(obj1).every(key => obj1[key] === obj2[key]);
}

for (const [file, expected] of Object.entries(tests)) {
    const result = parseMediaInfo(file);
    console.dir(result);
    console.log("\n");
}