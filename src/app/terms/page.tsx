import Link from "next/link";
import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

export const metadata = pageMeta({ title: "Terms of Use | 3D Designs", description: "The simple rules for using the 3D Designs website and its free 3D models.", path: "/terms/" });

export default function Terms() {
  return (
    <Text title="Terms of use" path="/terms/">
      <p>By using this site you agree to these terms. They are short.</p>
      <h2>Using the models</h2>
      <p>The <Link href="/license/">licence page</Link> says what you may do with the files. In short: use them freely, in personal and commercial work.</p>
      <h2>Using the site</h2>
      <p>Please don&apos;t attack the site, or load it so heavily that others can&apos;t use it.</p>
      <h2>Lessons and facts</h2>
      <p>The science and history models are simplified to explain an idea. Don&apos;t rely on them for engineering, safety or medical decisions.</p>
      <h2>Changes</h2>
      <p>We may add, change or remove models at any time. Files you have already downloaded stay yours to use.</p>
      <h2>Contact</h2>
      <p>If something here belongs to you and shouldn&apos;t be on the site, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we will look into it.</p>
    </Text>
  );
}
