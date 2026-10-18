import { CartIcon, BagIcon, TruckIcon } from "./icons";
import { WhatsAppIcon } from "./CartDrawer";

const STEPS = [
  { Icon: BagIcon, title: "Browse & Select", text: "Explore fresh produce, meat, poultry and other available items." },
  { Icon: CartIcon, title: "Add to Cart", text: "Add the products and quantities you need to your cart." },
  { Icon: WhatsAppIcon, title: "Send via WhatsApp", text: "Send your complete order to Fast Frosty Supplies through WhatsApp." },
  { Icon: TruckIcon, title: "Confirm & Receive", text: "We confirm availability, delivery details and payment before your order is delivered." },
];

export default function HowItWorks() {
  return (
    <section className="container section-block how-it-works" aria-labelledby="how-it-works-title">
      <div className="how-eyebrow">How it works</div>
      <h2 className="section-heading how-heading" id="how-it-works-title">How Fast Frosty Supplies Works</h2>
      <p className="how-sub">Get fresh food to your door in just a few simple steps.</p>
      <ol className="how-steps">
        {STEPS.map(({ Icon, title, text }, i) => (
          <li className="how-step" key={title}>
            <div className="how-step-top">
              <span className="how-step-icon"><Icon size={22} /></span>
              <span className="how-step-num" aria-hidden="true">{i + 1}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
