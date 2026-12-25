# Update my videos and series

Bookmark this page in GitHub. Sign in as Iautner. GitHub checks write access before anyone can publish. This guide is public, so keep drafts and credentials out of the repo.

| Change | Open in GitHub |
| --- | --- |
| Featured video, Videos list or episodes | [Edit videos](https://github.com/Iautner/Iautner.github.io/edit/dev/_data/videos.yml) |
| Existing series | [Choose a series](https://github.com/Iautner/Iautner.github.io/tree/dev/_series) or [edit StoneBlock 3](https://github.com/Iautner/Iautner.github.io/edit/dev/_series/stoneblock-3.md) |
| New series | [Create a series file](https://github.com/Iautner/Iautner.github.io/new/dev/_series) |

Choose **Commit changes**, then **Create a new branch**. Open the pull request against **dev**. For edits across two files, switch to your new branch before editing the second file. Check the diff and accessibility results, then merge to update [beta](https://beta.lautner.co/). Links and the main site publish separately.

## Pick the featured video

Move the line `featured: true` to the video you want. Keep the two leading spaces. Home uses the first marked video, or the first video if none is marked. The latest upload shortcut still follows vid.lautner.co.

## Update Videos

Move entire entries to change the order. To add a video, copy this example and replace the values with your published video's details. Use the 11 characters after `v=` or `youtu.be/`, without any extra query parameters. Keep the ID in quotes.

```yaml
- id: "eyLwIDj7YgA"
  title: "Stoneblock 3 | The Nether Dungeon!!"
  kind: Playthrough
  source: https://www.youtube.com/watch?v=eyLwIDj7YgA
  series: stoneblock-3
  episode_title: The Nether Dungeon!!
  order: 1
```

For a standalone upload, omit the final three lines. For an episode, use the series key and a numeric order. The lowest order appears first on the series page. Removing a video entry also removes it from the series. YouTube supplies the player artwork.

## Update Series

Name the new file after the series key, for example `stoneblock-3.md`. Start with these lines, replacing the example with verified details.

```yaml
---
title: StoneBlock 3
key: stoneblock-3
description: An underground Minecraft world of technology and magic.
resources:
  - stoneblock-3
---
```

Add optional notes below the closing line. Omit resources unless the ID exists in [resources.yml](../_data/resources.yml). For a confirmed playlist, add `verified_playlist_id` with the value after `list=` inside the front matter. This adds a playlist player above the episodes. Check playback on beta because a valid ID alone does not guarantee embedding is enabled.
