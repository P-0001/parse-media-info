# parse-media-info

Parse media filenames to extract title, season, episode, year, resolution/quality, codec, audio, group, and more — modern ESM, zero deps.

## Install

```bash
npm i parse-media-info
```

## Usage

```js
import parseMediaInfo from 'parse-media-info';
// or: import { parseMediaInfo } from 'parse-media-info';

console.log(parseMediaInfo('The.Simpsons.S01E01.HDTV.x264-LOL.mp4'));
// {
//   title: 'The Simpsons',
//   season: 1,
//   episode: 1,
//   quality: 'HDTV',
//   codec: 'x264',
//   group: 'LOL'
//   // episodeName?: string,
//   // year?: number,
//   // resolution?: '720p' | '1080p' | ...,
//   // audio?: 'DD5.1' | 'AAC' | ...,
//   // excess?: string | string[]
// }
```

## API

- `parseMediaInfo(fileName: string): Parsed` — Parses a media filename (or path) and returns an object with detected fields.

Returned fields (when found):
- `title: string`
- `season?: number`
- `episode?: number`
- `episodeName?: string`
- `year?: number`
- `resolution?: string` (e.g., `720p`, `1080p`, `2160p`)
- `quality?: string` (e.g., `WEBRip`, `WEB-DL`, `HDTV`, `BluRay`)
- `codec?: string` (e.g., `x264`, `x265`, `H264`)
- `audio?: string` (e.g., `DD5.1`, `AAC`, `DTS`)
- `group?: string` (e.g., `LOL`, `PSA`)
- `excess?: string | string[]` (leftover tokens after removing recognized parts)

Notes:
- The parser is resilient to common separators like `.`, `_`, `-`, and extra tags in `[]`, `{}`, or parentheses.
- Input can be a plain filename or a full path; only the basename is parsed.

## ESM Only
This package targets modern Node (ES Modules). Use Node 18+.

## License
MIT © 2025 P-0001
