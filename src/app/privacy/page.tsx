import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";
import { EMAIL, GA_ID } from "@/lib/site";

export const metadata = pageMeta({ title: "Privacy Policy | 3D Designs", description: "What 3D Designs does and doesn't record when you view or download a 3D model.", path: "/privacy/" });

export default function Privacy() {
  return (
    <Text title="Privacy policy" path="/privacy/">
      <p>You can view and download every model without an account. We ask for your name and email only if you send us a message, and never for payment details.</p>
      <h2>Visit counts</h2>
      <p>We count visits with CodeLove&apos;s own counter, which loads from admin.codelove.in. It helps us see which pages people use and which sites they came from.</p>
      {GA_ID && <p>We also use Google Analytics, which sets cookies and sends Google details of your visit, such as the pages you open and your approximate location. You can block it with your browser&apos;s settings or Google&apos;s opt-out add-on.</p>}
      {ADMAVEN_SCRIPT && (
        <>
          <h2>Ads</h2>
          <p>Ads from AdMaven pay for this site. AdMaven may use cookies and see your IP address, browser and the page you are on. An ad can open in a new tab.</p>
        </>
      )}
      <h2>What stays on your device</h2>
      <p>The 3D view and the PNG pictures are made in your browser. Nothing you make here is uploaded.</p>
      <h2>Contact messages</h2>
      <p>If you send a message from the contact page, we store your name, email address and message in Google Firebase so we can read it and reply. We use it only for that. To have a message deleted, email us.</p>
      <h2>Hosting</h2>
      <p>The site runs on GitHub Pages. GitHub may log your IP address to keep its service safe.</p>
      <h2>Questions</h2>
      <p>Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </Text>
  );
}
