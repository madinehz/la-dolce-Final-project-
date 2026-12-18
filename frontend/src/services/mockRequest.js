// ========== Local data as a Promise ==========
// Used for content that has no API yet (the gallery), so it loads the same way as API data.

export function mockRequest(data, latency = 0) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), latency)
  })
}
