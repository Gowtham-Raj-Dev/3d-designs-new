import ContactPanel from "@/components/ContactPanel";
import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

export const metadata = pageMeta({ title: "Contact | 3D Designs", description: "Ask for a new 3D model, report a file that doesn't open, or ask a question about using the models.", path: "/contact/" });

export default function Contact() {
  return (
    <Text title="Contact" path="/contact/">
      <p>Send a message here, or write by email or WhatsApp.</p>
      <div style={{ color: "var(--ink)", marginTop: 32, maxWidth: 920 }}>
        <ContactPanel
          site="3ddesigns.codelove.in"
          email={EMAIL}
          accent="var(--accent)"
          accentInk="var(--accent-ink)"
          bugHint="The model's name, the program and its version, and what happened."
        />
      </div>
      <h2>If a file doesn&apos;t open</h2>
      <p>Tell us the model&apos;s name, the program and its version. That is usually enough to find the problem.</p>
      <h2>If you want a new model</h2>
      <p>Say what it is, what it should do and where you will use it. We can&apos;t make every request, but we read them all.</p>
    </Text>
  );
}
