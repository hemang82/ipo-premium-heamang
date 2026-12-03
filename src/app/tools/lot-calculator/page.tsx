import { permanentRedirect } from "next/navigation";

export default function LegacyLotCalculatorRedirect() {
  permanentRedirect("/tools/lot-size");
}
