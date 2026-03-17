import React from "react";

/* ---------------- CATEGORIES ---------------- */

const categories = [
  { title: "Women's Salon", icon: "💇‍♀️" },
  { title: "Men's Salon", icon: "💇‍♂️" },
  { title: "AC Repair", icon: "❄️" },
  { title: "Plumber", icon: "🚰" },
  { title: "Electrician", icon: "💡" },
  { title: "Cleaning", icon: "🧹" },
  { title: "Painting", icon: "🎨" },
  { title: "Appliance Repair", icon: "🔧" },
];

/* ---------------- SERVICES DATA ---------------- */

const mostBookedServices = [
  { name: "AC Service", price: "₹499", image: "/services/ac.jpg" },
  { name: "Bathroom Cleaning", price: "₹399", image: "/services/bathroom.jpg" },
  { name: "Haircut at Home", price: "₹299", image: "/services/haircut.jpg" },
  { name: "Tap Repair", price: "₹199", image: "/services/tap.jpg" },
];

const newNoteworthy = [
  { name: "Water Purifier", image: "/services/water-purifier.jpg" },
  { name: "AC Repair", image: "/services/ac.jpg" },
  { name: "Bathroom Cleaning", image: "/services/bathroom.jpg" },
  { name: "Sofa Cleaning", image: "/services/sofa.jpg" },
];

const salonForWomen = [
  { name: "Waxing", image: "/services/waxing.jpg" },
  { name: "Facial", image: "/services/facial.jpg" },
  { name: "Haircut", image: "/services/haircut.jpg" },
  { name: "Cleanup", image: "/services/cleanup.jpg" },
];

const cleaningEssentials = [
  { name: "Kitchen Cleaning", image: "/services/kitchen.jpg" },
  { name: "Bathroom Cleaning", image: "/services/bathroom.jpg" },
  { name: "Sofa Cleaning", image: "/services/sofa.jpg" },
  { name: "Full Home Cleaning", image: "/services/fullHomeClean.jpg" },
];

/* ---------------- PAGE ---------------- */

const Home = () => {
  return (
    <div className="bg-white">

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Home services at your doorstep
          </h1>
          <p className="mt-3 text-gray-600">
            Book trusted professionals for all your home needs
          </p>

          <div className="mt-5 grid grid-cols-4 gap-3">
            {categories.map((c) => (
              <div
                key={c.title}
                className="border rounded-lg p-3 text-center hover:shadow-md transition cursor-pointer"
              >
                <div className="text-2xl">{c.icon}</div>
                <p className="text-xs mt-1 font-medium">{c.title}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <img
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952"
            className="rounded-lg object-cover h-40 w-full"
          />
          <img
            src="https://images.unsplash.com/photo-1600334129128-685c5582fd35"
            className="rounded-lg object-cover h-40 w-full"
          />
        </div>
      </section>

      {/* NEW & NOTEWORTHY */}
      <Section title="New & noteworthy">
        {newNoteworthy.map((s) => (
          <Card key={s.name} title={s.name} image={s.image} />
        ))}
      </Section>

      {/* MOST BOOKED */}
      <Section title="Most booked services">
        {mostBookedServices.map((s) => (
          <Card
            key={s.name}
            title={s.name}
            price={s.price}
            image={s.image}
          />
        ))}
      </Section>

      {/* SALON FOR WOMEN */}
      <Section title="Salon for Women">
        {salonForWomen.map((s) => (
          <Card key={s.name} title={s.name} image={s.image} />
        ))}
      </Section>

      {/* CLEANING ESSENTIALS */}
      <Section title="Cleaning essentials">
        {cleaningEssentials.map((s) => (
          <Card key={s.name} title={s.name} image={s.image} />
        ))}
      </Section>
    </div>
  );
};

export default Home;

/* ---------------- COMPONENTS ---------------- */

const Section = ({ title, children }) => (
  <section className="max-w-7xl mx-auto px-4 mb-10">
    <h2 className="text-xl font-semibold mb-4">{title}</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {children}
    </div>
  </section>
);

const Card = ({ title, price, image }) => (
  <div className="border rounded-lg p-3 hover:shadow-md transition cursor-pointer">
    <img
      src={image}
      alt={title}
      className="h-28 w-full object-cover rounded mb-2"
    />
    <h4 className="text-sm font-medium">{title}</h4>
    {price && (
      <p className="text-xs text-gray-600 mt-1">{price}</p>
    )}
  </div>
);
