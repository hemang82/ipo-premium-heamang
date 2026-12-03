import { permanentRedirect } from "next/navigation";

export default function IpoGmpRedirectPage() {
  permanentRedirect("/ipo/live");
}
