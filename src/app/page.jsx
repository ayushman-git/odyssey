import Contact from "@/components/Contact";
import HorizonFooter from "@/components/CosmisFooter/HorizonFooter";
import DeferredStack from "@/components/home/DeferredStack";
import HomeHero from "@/components/home/HomeHero";
import JsonLd from "@/components/JsonLd";
import ProjectGallery from "@/components/ProjectGallery";
import { AUTHOR_NAME, absoluteUrl, personSchema, websiteRef } from "@/data/site";

export const metadata = {
  alternates: { canonical: absoluteUrl("/") },
};

const profileSchema = {
  "@type": "ProfilePage",
  "@id": `${absoluteUrl("/")}#profile`,
  name: AUTHOR_NAME,
  url: absoluteUrl("/"),
  isPartOf: websiteRef,
  mainEntity: personSchema,
};

// The bio, projects and footer are in the server HTML, so a crawler that never
// scrolls or runs JavaScript still reads who the site is about. Only the sky
// canvases wait until they are near the screen.
export default function Home() {
  return (
    <main>
      <JsonLd graph={[profileSchema]} />

      <div className="bg-black min-h-screen md:p-4 p-0">
        <HomeHero />

        <section id="about" className="relative overflow-hidden">
          <Contact />
        </section>

        <section id="projects" className="px-6 md:px-16 lg:px-24 py-20 relative z-20 bg-black">
          <ProjectGallery />
        </section>

        <DeferredStack />

        <section className="bg-black">
          <HorizonFooter />
        </section>
      </div>
    </main>
  );
}
