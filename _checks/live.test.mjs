import assert from 'node:assert/strict'
import { test } from 'node:test'
import { confirmedStreams } from '../assets/js/live.mjs'

const now = Date.parse('2025-01-01T00:02:00Z')
const checked = '2025-01-01T00:00:00Z'
const youtube = { platform: 'youtube', video_id: 'fixture0001' }
const twitch = { platform: 'twitch', channel: 'lautnergames' }
const snapshot = (...streams) => ({ state: 'confirmed', checked_at: checked, streams })

test('offline, unavailable, and missing data stay hidden', () => {
  for (const state of ['offline', 'unavailable', 'unknown']) assert.deepEqual(confirmedStreams({ ...snapshot(youtube), state }, now), [])
  assert.deepEqual(confirmedStreams(null, now), [])
})
test('single and simultaneous platforms retain one destination per platform', () => {
  assert.deepEqual(confirmedStreams(snapshot(youtube), now), [['YouTube', 'https://www.youtube.com/watch?v=fixture0001']])
  assert.deepEqual(confirmedStreams(snapshot(twitch), now), [['Twitch', 'https://www.twitch.tv/lautnergames']])
  assert.deepEqual(confirmedStreams(snapshot(twitch, youtube, twitch), now).map(row => row[0]), ['Twitch', 'YouTube'])
})
test('expired, future, invalid or unrelated streams stay hidden', () => {
  for (const time of ['invalid', '2025-01-01T00:03:00Z', '2024-12-31T23:57:00Z']) {
    assert.deepEqual(confirmedStreams({ ...snapshot(twitch), checked_at: time }, now), [])
  }
  assert.deepEqual(confirmedStreams(snapshot({ ...youtube, video_id: '/' }, { ...twitch, channel: 'other' }), now), [])
})
