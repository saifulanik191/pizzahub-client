import Image from "next/image";
import React from "react";

const categories = [
  {
    title: "Maxican Pizza",
    image: "/images/maxican-pizza.png",
    alt: "Mexican pizza",
    href: "#pizza",
  },
  {
    title: "Soft Drinks",
    image: "/images/soft-drink.png",
    alt: "Soft drink with ice",
    href: "#drinks",
  },
  {
    title: "French Fry",
    image: "/images/french-fry.png",
    alt: "French fries",
    href: "#fries",
  },
];

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}
export default function CategoryCards() {
  return (
    <section className="relative z-20 -mt-16 bg-transparent px-5 pb-16 sm:-mt-20 lg:-mt-[70px]">
      <div className="mx-auto grid max-w-[1135px] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <article
            key={category.title}
            className="group relative isolate h-[386px] overflow-hidden rounded-[12px] bg-white shadow-[0_18px_35px_rgba(0,0,0,0.09)]"
          >
            {/* Red header with a deep curved lower edge */}
            <div className="absolute inset-x-0 top-0 h-[220px] rounded-b-[42%_28%] bg-[#f52f2b]" />

            <div className="relative z-10 flex flex-col items-center pt-[43px] text-center">
              <h2 className="text-[27px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                {category.title}
              </h2>

              <a
                href={category.href}
                className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-[#ffb900] px-[15px] py-[8px] text-[12px] font-extrabold text-white transition-colors duration-200 hover:bg-[#ffb900]"
              >
                <ArrowIcon />
                SEE MENU
              </a>
            </div>

            {/* Product overlaps the red header and white card body */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[230px] items-end justify-center">
              <Image
                src={category.image}
                alt={category.alt}
                width={520}
                height={420}
                sizes="(max-width: 640px) 82vw, (max-width: 1024px) 40vw, 350px"
                className="h-full w-[82%] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
