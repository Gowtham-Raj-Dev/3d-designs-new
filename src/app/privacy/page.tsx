import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { EMAIL, GA_ID } from "@/lib/site";

export const metadata = pageMeta({ title: "Privacy Policy | 3D Designs", description: "What 3D Designs does and doesn't record when you view or download a 3D model.", path: "/privacy/" });

export default function Privacy() {
  return (
    <Text title="Privacy policy" path="/privacy/">
      <p>You can view and download every model without an account. We never ask for your name, email or payment details.</p>
      <h2>Visit counts</h2>
      <p>We count visits with CodeLove&apos;s own counter, which loads from admin.codelove.in. It helps us see which pages people use and which sites they came from.</p>
      {GA_ID && <p>We also use Google Analytics, which sets cookies and sends Google details of your visit, such as the pages you open and your approximate location. You can block it with your browser&apos;s settings or Google&apos;s opt-out add-on.</p>}
      <h2>What stays on your device</h2>
      <p>The 3D view, the PNG pictures and the ZIP files are made in your browser. Nothing you make here is uploaded.</p>
      <h2>Hosting</h2>
      <p>The site runs on GitHub Pages. GitHub may log your IP address to keep its service safe.</p>
      <h2>Questions</h2>
      <p>Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </Text>
  );
}
