const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"])

function isLikelyPhone() {
  const mobileUserAgent =
    /Android.*Mobile|iPhone|iPod|IEMobile|Windows Phone|BlackBerry|Opera Mini/i.test(
      navigator.userAgent,
    )

  const mobileHint = navigator.userAgentData?.mobile ?? mobileUserAgent
  const hasTouchInput = navigator.maxTouchPoints > 0
  const hasCoarsePointer = window.matchMedia("(pointer: coarse)").matches

  return mobileHint && (hasTouchInput || hasCoarsePointer)
}

const isLocalDevelopment = LOCAL_HOSTS.has(window.location.hostname)
const forceDesktop = new URLSearchParams(window.location.search).get("desktop") === "1"
const shouldBlockMobile = !isLocalDevelopment && !forceDesktop && isLikelyPhone()

if (shouldBlockMobile) {
  document.documentElement.classList.add("mobile-preintro-active")
}

document.documentElement.classList.remove("mobile-preintro-pending")

if (!shouldBlockMobile) {
  await import("./main.js")
}
