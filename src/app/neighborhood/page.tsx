import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/shared/PageHero";
import NeighborhoodMap from "@/components/neighborhood/NeighborhoodMap";
import BookTourButton from "@/components/residences/BookTourButton";
import { BreadcrumbSchema } from "../structured-data";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  alternates: { canonical: "/neighborhood" },
  title: "Hialeah Apartments Near Metrorail & Downtown Miami",
  description:
    "Metro Parc is 2 blocks from the Metrorail/Tri-Rail station in Hialeah — 20 min to Downtown Miami, 25 min to Brickell, 15 min to the Health District, 13 min to Miami Airport. Minutes from Miami Springs, Doral & Miami Lakes.",
};

const TRANSIT_STATS = [
  { number: "5 min", label: "To Metrorail / Tri-Rail" },
  { number: "15 min", label: "To Health District" },
  { number: "20 min", label: "To Downtown Miami" },
  { number: "25 min", label: "To Brickell" },
  { number: "13 min", label: "To Miami Airport" },
];

const COMMUTE_DESTINATIONS = [
  {
    place: "Health District",
    time: "15 min",
    via: "Metrorail",
    desc: "Jackson Memorial, UM Medical, Civic Center — Florida's largest healthcare corridor.",
  },
  {
    place: "Downtown Miami",
    time: "20 min",
    via: "Metrorail",
    desc: "Government Center, office towers, courthouse. Direct Green Line ride.",
  },
  {
    place: "Brickell",
    time: "25 min",
    via: "Metrorail",
    desc: (
      <>
        Miami&apos;s financial district.{" "}
        <Link href="/availability" className="underline text-clouds">View current apartment pricing</Link>{" "}
        at Metro Parc.
      </>
    ),
  },
  {
    place: "Miami Airport",
    time: "13 min",
    via: "by car",
    desc: "4 miles via Okeechobee Rd. Ideal for airline crews and frequent travelers.",
  },
  {
    place: "Doral",
    time: "10 min",
    via: "by car",
    desc: "Corporate parks, logistics hubs, and some of Miami's best restaurants.",
  },
  {
    place: "Broward County",
    time: "45 min",
    via: "Tri-Rail",
    desc: "Reverse-commute north. Tri-Rail connects directly from the transfer station.",
  },
];

const POI_GROUPS = [
  {
    category: "Restaurants & Cafes",
    icon: "🍽",
    items: [
      "Kush by Stephens",
      "La Fresa Francesa",
      "Trigo Café Tapas Wine",
      "La Bodeguita",
      "Breadman Bakery",
      "Vicky Bakery",
    ],
  },
  {
    category: "Shopping & Services",
    icon: "🛒",
    items: [
      "Publix Super Market",
      "Hialeah Hospital",
      "Westland Mall",
      "Target",
      "Presidente Supermarket",
      "Fresco Y Mas",
    ],
  },
  {
    category: "Parks & Entertainment",
    icon: "🌳",
    items: [
      "McDonald Water Park",
      "Amelia Earhart Park",
      "AMC Hialeah 12",
      "Milander Park",
      "Babcock Park",
      "K1 Speed Indoor Go-Karts",
    ],
  },
];

export default function NeighborhoodPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE_URL },
          { name: "Neighborhood", url: `${SITE_URL}/neighborhood` },
        ]}
      />

      {/* Hero */}
      <PageHero
        title="Culture and Connection"
        subtitle="Everything Within Reach"
        imageSrc="/images/neighborhood/neighborhood-hero.jpg"
        imageAlt="Metro Parc apartments near Metrorail and Tri-Rail station in Hialeah FL"
      />

      {/* Intro */}
      <section className="bg-clouds py-[clamp(3rem,10vw,6rem)] px-8">
        <div className="max-w-[800px] mx-auto text-center">
          <p className="font-decorative text-[0.875rem] tracking-[0.15em] text-avocado uppercase mb-4">
            Your Neighborhood
          </p>
          <h2 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-city-night mb-6 leading-[1.2]">
            Living in Hialeah Means Being Connected to All of Miami
          </h2>
          <p className="text-city-night-light leading-[1.8]">
            Metro Parc sits two blocks from the Hialeah Metrorail and Tri-Rail Transfer Station — the only apartment community in Hialeah with this level of direct rail access. This is a place people are discovering — and Metro Parc puts you at the center of it.
          </p>
        </div>
      </section>


      {/* Commute Times — image-backed */}
      <section className="relative py-[clamp(3rem,10vw,6rem)] px-8">
        <div className="absolute inset-0">
          <Image
            src="/images/neighborhood/commute-trirail.jpg"
            alt="Tri-Rail and Metrorail commute from Hialeah apartments near Downtown Miami"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-deep-ocean/88" />
        </div>
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <p className="font-decorative text-[0.875rem] tracking-[0.15em] text-avocado uppercase mb-4 text-center">
            Metrorail &amp; Tri-Rail Access
          </p>
          <h2 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-clouds mb-4 text-center leading-[1.2]">
            Your Commute. Without the Traffic.
          </h2>
          <p className="text-clouds/60 text-center max-w-[600px] mx-auto mb-12 leading-[1.8]">
            Step out the door, walk two blocks, and board the train. Here&apos;s where it takes you.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMMUTE_DESTINATIONS.map((dest) => (
              <div
                key={dest.place}
                className="border border-clouds/10 rounded-lg p-6 hover:border-avocado/40 transition-colors duration-300"
              >
                <div className="flex items-baseline gap-3 mb-1">
                  <span className="text-[clamp(1.75rem,3vw,2.25rem)] font-[800] text-avocado leading-none">
                    {dest.time}
                  </span>
                  <span className="font-decorative text-[0.7rem] uppercase tracking-[0.12em] text-clouds/40">
                    {dest.via}
                  </span>
                </div>
                <p className="text-clouds font-bold text-[1rem] mb-2">{dest.place}</p>
                <p className="text-clouds/50 text-[0.85rem] leading-[1.7]">{dest.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local Dining & Culture */}
      <section className="bg-clouds py-[clamp(3rem,10vw,6rem)] px-8">
        <div className="max-w-[1200px] mx-auto">
          <p className="font-decorative text-[0.875rem] tracking-[0.15em] text-avocado uppercase mb-4 text-center">
            Around the Corner
          </p>
          <h2 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-city-night mb-4 text-center leading-[1.2]">
            Hialeah Has Its Own Food Scene
          </h2>
          <p className="text-city-night-light text-center max-w-[560px] mx-auto mb-12 leading-[1.8]">
            Cuban cafecito at the ventanita. Churros at the food truck park. Sushi in a container. This neighborhood has range.
          </p>

          {/* Mobile: horizontal scroll */}
          <div className="md:hidden overflow-x-auto scrollbar-hide -mx-8 px-8 pb-2">
            <div className="flex gap-4 w-max">
              {[
                { img: "/images/neighborhood/dining-ventanita.jpg", name: "La Ventanita", tag: "Cuban Coffee", desc: "Cafecito culture, right outside your door" },
                { img: "/images/neighborhood/dining-molinas.jpg", name: "Molina's Ranch", tag: "Cuban Restaurant", desc: "A Hialeah institution since 1959" },
                { img: "/images/neighborhood/dining-churro-mania.jpg", name: "Churro Mania", tag: "Food Truck", desc: "Churros, hot drinks, and good vibes" },
                { img: "/images/neighborhood/dining-burger-trap.jpg", name: "Burger Trap", tag: "Food Hall", desc: "Burgers and neon at the outdoor food hall" },
                { img: "/images/neighborhood/dining-temaki.jpg", name: "Temaki", tag: "Sushi", desc: "Rolls and tempura in a container park" },
              ].map((place) => (
                <div key={place.name} className="relative w-[72vw] max-w-[280px] h-[360px] rounded-xl overflow-hidden shrink-0 group">
                  <Image src={place.img} alt={`${place.name} near Metro Parc apartments in Hialeah`} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="72vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-city-night/90 via-city-night/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="font-decorative text-[0.7rem] uppercase tracking-[0.15em] text-avocado mb-1">{place.tag}</p>
                    <p className="text-clouds font-bold text-[1rem] mb-1">{place.name}</p>
                    <p className="text-clouds/70 text-[0.8rem] leading-[1.5]">{place.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop: grid */}
          <div className="hidden md:grid grid-cols-5 gap-4">
            {[
              { img: "/images/neighborhood/dining-ventanita.jpg", name: "La Ventanita", tag: "Cuban Coffee", desc: "Cafecito culture, right outside your door" },
              { img: "/images/neighborhood/dining-molinas.jpg", name: "Molina's Ranch", tag: "Cuban Restaurant", desc: "A Hialeah institution since 1959" },
              { img: "/images/neighborhood/dining-churro-mania.jpg", name: "Churro Mania", tag: "Food Truck", desc: "Churros, hot drinks, and good vibes" },
              { img: "/images/neighborhood/dining-burger-trap.jpg", name: "Burger Trap", tag: "Food Hall", desc: "Burgers and neon at the outdoor food hall" },
              { img: "/images/neighborhood/dining-temaki.jpg", name: "Temaki", tag: "Sushi", desc: "Rolls and tempura in a container park" },
            ].map((place) => (
              <div key={place.name} className="relative h-[420px] rounded-xl overflow-hidden group cursor-default">
                <Image src={place.img} alt={`${place.name} near Metro Parc apartments in Hialeah`} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="20vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-city-night/90 via-city-night/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-decorative text-[0.65rem] uppercase tracking-[0.15em] text-avocado mb-1">{place.tag}</p>
                  <p className="text-clouds font-bold text-[0.95rem] mb-1">{place.name}</p>
                  <p className="text-clouds/70 text-[0.78rem] leading-[1.5]">{place.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map — full bleed */}
      <section className="bg-city-night pt-[clamp(3rem,10vw,6rem)] pb-0">
        <div className="max-w-[1200px] mx-auto px-8 mb-8">
          <p className="font-decorative text-[0.875rem] tracking-[0.15em] text-avocado uppercase mb-4 text-center">
            Explore Nearby
          </p>
          <h2 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-clouds text-center leading-[1.2]">
            Everything Within Reach
          </h2>
        </div>
        <NeighborhoodMap />
      </section>

      {/* Neighborhood Photo Strip */}
      <div className="flex w-full overflow-x-auto scrollbar-hide">
        {[
          { src: "/images/neighborhood/strip-ventanita-walk.jpg", alt: "Picking up a cafecito near Metro Parc apartments in Hialeah" },
          { src: "/images/neighborhood/strip-food-park-walk.jpg", alt: "Friends exploring the local food park near Hialeah apartments" },
          { src: "/images/neighborhood/strip-food-park-table.jpg", alt: "Dining outdoors at the food park near Metro Parc in Hialeah" },
          { src: "/images/neighborhood/strip-burger-trap-neon.jpg", alt: "Burger Trap Miami neon sign near Hialeah Metrorail apartments" },
        ].map((photo, i) => (
          <div
            key={i}
            className="relative flex-none w-[75vw] md:w-[25%] h-[300px] md:h-[380px]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              className="object-cover object-center"
              sizes="(min-width: 768px) 25vw, 75vw"
            />
          </div>
        ))}
      </div>

      {/* Full-bleed transit photo */}
      <div className="relative w-full h-[280px] md:h-[420px] overflow-hidden">
        <Image
          src="/images/neighborhood/transit-boarding.jpg"
          alt="Boarding the Metrorail at Hialeah station"
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>

      {/* Walk Score */}
      <div className="bg-city-night py-4 px-8">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center gap-6">
          <div className="flex items-baseline gap-3">
            <span className="text-avocado font-[800] text-[1.75rem] leading-none">73</span>
            <span className="text-clouds font-bold text-[0.95rem]">Walk Score®</span>
            <span className="text-clouds/50 text-[0.85rem]">— Very Walkable</span>
          </div>
        </div>
      </div>

      {/* Price-Value Callout — image-backed */}
      <section className="relative py-[clamp(3rem,8vw,5rem)] px-8 text-center">
        <div className="absolute inset-0">
          <Image
            src="/images/neighborhood/street-3.jpg"
            alt="Hialeah neighborhood street near Metro Parc apartments and Metrorail"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-avocado/90" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <p className="font-decorative text-[0.875rem] tracking-[0.15em] text-city-night/60 uppercase mb-4">
            Direct Metrorail Access
          </p>
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold text-city-night mb-6 leading-[1.2]">
            Brickell Commute. Hialeah Rent.
          </h2>
          <p className="text-city-night/70 leading-[1.8] max-w-[600px] mx-auto mb-8">
            Take Metrorail from Hialeah to Brickell in 25 minutes.{" "}
            <Link href="/availability" className="underline">Check current rents and availability</Link>{" "}
            at Metro Parc.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/availability"
              className="inline-flex items-center gap-2 px-8 py-4 bg-city-night text-clouds rounded-full font-decorative text-[0.875rem] uppercase tracking-[0.1em] no-underline transition-all duration-300 hover:bg-city-night/80"
            >
              See Available Apartments
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-deep-ocean text-clouds py-16 px-8 text-center">
        <h2 className="text-[clamp(1.5rem,4vw,2.25rem)] font-bold mb-3">
          Make Hialeah Your Home
        </h2>
        <p className="text-clouds/60 mb-8 font-body">
          Come see the neighborhood — and the apartment — for yourself.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <BookTourButton />
          <Link
            href="/availability"
            className="inline-flex items-center gap-2 px-8 py-4 bg-transparent text-clouds border border-clouds/40 rounded-full font-decorative text-[0.875rem] uppercase tracking-[0.1em] no-underline transition-all duration-300 hover:border-clouds/80 hover:bg-clouds/[0.08]"
          >
            View Availability
          </Link>
        </div>
      </section>
    </>
  );
}
