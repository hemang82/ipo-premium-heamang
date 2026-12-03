import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR } from "../helpers";

export const calculatePeerComparison: CalculatorFn = (inputs) => {
  const ipoPrice = parseNum(inputs.ipoPrice);
  const ipoEps = parseNum(inputs.ipoEps);
  const peer1Pe = parseNum(inputs.peer1Pe);
  const peer2Pe = parseNum(inputs.peer2Pe);
  const peer3Pe = parseNum(inputs.peer3Pe);

  const errors: Record<string, string> = {};
  if (!isPositive(ipoPrice)) errors.ipoPrice = "Enter IPO issue price (> ₹0).";
  if (!isPositive(ipoEps)) errors.ipoEps = "Enter positive IPO EPS (> ₹0).";
  if (!isPositive(peer1Pe)) errors.peer1Pe = "Enter Peer 1 P/E (> 0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Peer Average P/E", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const peerPes = [peer1Pe];
  if (Number.isFinite(peer2Pe) && peer2Pe > 0) peerPes.push(peer2Pe);
  if (Number.isFinite(peer3Pe) && peer3Pe > 0) peerPes.push(peer3Pe);

  const avgPeerPe = peerPes.reduce((a, b) => a + b, 0) / peerPes.length;
  const ipoPe = ipoPrice / ipoEps;
  const fairValue = ipoEps * avgPeerPe;
  const cheaperThanPeers = ipoPe <= avgPeerPe;

  return {
    valid: true,
    primaryLabel: "IPO P/E vs Peer Average",
    primaryValue: `${ipoPe.toFixed(2)}x vs ${avgPeerPe.toFixed(2)}x`,
    primarySubtext: cheaperThanPeers
      ? `Attractively priced vs ${peerPes.length} listed peer(s) • Implied fair value: ${formatINR(fairValue, { decimals: 2 })}`
      : `Priced higher than ${peerPes.length} listed peer(s) • Implied fair value: ${formatINR(fairValue, { decimals: 2 })}`,
    primaryTone: cheaperThanPeers ? "positive" : "negative",
    secondaryMetrics: [
      { label: "IPO P/E", value: `${ipoPe.toFixed(2)}x` },
      { label: "Peer Avg P/E", value: `${avgPeerPe.toFixed(2)}x` },
      { label: "Implied Fair Price", value: formatINR(fairValue, { decimals: 2 }), tone: cheaperThanPeers ? "positive" : "negative" },
    ],
    breakdown: [
      { label: "IPO Issue P/E", value: `${ipoPe.toFixed(2)}x`, highlight: cheaperThanPeers ? "positive" : "negative" },
      { label: "Peer 1 P/E", value: `${peer1Pe.toFixed(2)}x` },
      ...(Number.isFinite(peer2Pe) && peer2Pe > 0 ? [{ label: "Peer 2 P/E", value: `${peer2Pe.toFixed(2)}x` }] : []),
      ...(Number.isFinite(peer3Pe) && peer3Pe > 0 ? [{ label: "Peer 3 P/E", value: `${peer3Pe.toFixed(2)}x` }] : []),
      { label: "Average Peer P/E", value: `${avgPeerPe.toFixed(2)}x` },
      { label: "Implied Fair Price", value: formatINR(fairValue, { decimals: 2 }) },
    ],
    warnings: [
      "Enter the latest values from the official RHP / exchange website.",
    ],
  };
};
