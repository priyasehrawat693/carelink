
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import {
  Baby,
  HeartHandshake,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle,
  UserRoundCheck,
  Heart,
  Activity,
  HandHeart
} from "lucide-react";

const services = [
  {
    icon: Baby,
    title: "Child Care",
    description: "Reliable and loving care for your little ones.",
  },
  {
    icon: HeartHandshake,
    title: "Elder Care",
    description: "Respectful support for seniors and their daily needs.",
  },
  {
    icon: Activity,
    title: "Recovery Care",
    description: "Personal assistance after surgery or an accident.",
  },
  {
    icon: Heart,
    title: "Postnatal Care",
    description: "Thoughtful support for mothers and newborns.",
  },
];

const benefits = [
  "Caregiver profile verification",
  "Care tailored to individual needs",
  "Transparent booking process",
  "Updates and communication with families",
];

function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-100 via-white to-cyan-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-14 items-center">

            {/* Hero content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-white border border-teal-300 rounded-full px-4 py-2 shadow-sm mb-7">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                <span className="text-sm font-semibold text-teal-800">
                  CARE THAT CONNECTS
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] tracking-tight text-slate-900">
                Compassionate care,
                <span className="block text-teal-800 mt-2">
                  right at home.
                </span>
              </h1>

              <p className="text-lg text-slate-600 leading-8 mt-7 max-w-xl">
                Finding the right care for your loved ones should feel simple.
                Connect with caregivers for children, seniors, mothers and
                people who need recovery support.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-9">
                <Link
                  to="/signup?role=customer"
                  className="inline-flex justify-center items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-7 py-4 rounded-xl font-semibold shadow-lg shadow-teal-600/20 transition"
                >
                  Hire a Caregiver
                  <ArrowRight size={19} />
                </Link>

                <Link
                  to="/signup?role=caregiver"
                  className="inline-flex justify-center items-center gap-2 bg-white border border-slate-200 hover:border-teal-500 hover:text-teal-800 text-slate-700 px-7 py-4 rounded-xl font-semibold transition"
                >
                  Become a Caregiver
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-3 mt-9 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <CheckCircle size={17} className="text-teal-800" />
                  Verified profiles
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle size={17} className="text-teal-800" />
                  Care at home
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative">
              <div className="absolute -top-8 -right-5 w-32 h-32 bg-teal-200/50 rounded-full blur-2xl"></div>
              <div className="absolute -bottom-8 -left-5 w-36 h-36 bg-cyan-200/50 rounded-full blur-2xl"></div>

              <div className="relative bg-white p-4 sm:p-6 rounded-[2rem] shadow-2xl shadow-teal-900/10 border border-white">
                <div className="rounded-3xl bg-gradient-to-br from-teal-100 to-cyan-100 min-h-[350px] flex flex-col items-center justify-center text-center p-8">
                  <div className="bg-white rounded-full p-7 shadow-md mb-6">
                    <HandHeart size={76} className="text-teal-800" strokeWidth={1.5} />
                  </div>

                  <h2 className="text-2xl font-bold text-slate-800">
                    Care begins with connection.
                  </h2>
                  <p className="text-slate-600 mt-3 max-w-xs leading-7">
                    Bringing families and caring professionals together.
                  </p>
                </div>

                {/* Floating trust card */}
                <div className="flex items-center gap-3 mt-5 p-3 sm:p-4 rounded-2xl bg-slate-50">
                  <div className="bg-teal-200 p-3 rounded-xl">
                    <ShieldCheck size={27} className="text-teal-800" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">
                      Safety comes first
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Caregiver verification process
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">

          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-sm font-bold tracking-widest text-teal-800 uppercase">
              Our Services
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4">
              Care for every stage of life
            </h2>
            <p className="text-slate-500 mt-4 leading-7">
              Every family is different. Find support that matches your
              loved one's needs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <div
                  key={index}
                  className="group bg-white p-7 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300"
                >
                  <div className="w-14 h-14 flex items-center justify-center bg-teal-150 rounded-2xl group-hover:bg-teal-700 transition">
                    <Icon
                      size={29}
                      className="text-teal-800 group-hover:text-white transition"
                    />
                  </div>

                  <h3 className="text-xl font-bold text-slate-800 mt-6">
                    {service.title}
                  </h3>

                  <p className="text-slate-500 leading-7 mt-3">
                    {service.description}
                  </p>

                  <Link
                    to="/find-caregiver"
                    className="inline-flex items-center gap-2 text-teal-800 font-semibold text-sm mt-6 hover:gap-3 transition-all"
                  >
                    Explore care <ArrowRight size={16} />
                  </Link>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Why CareLink */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-14 items-center">

          <div className="bg-teal-150 rounded-[2rem] p-10 sm:p-14">
            <div className="bg-white rounded-2xl p-7 shadow-sm">
              <UserRoundCheck size={45} className="text-teal-800" />
              <h3 className="text-2xl font-bold text-slate-800 mt-5">
                People first. Care always.
              </h3>
              <p className="text-slate-600 mt-3 leading-7">
                CareLink is designed to make finding and arranging care
                more convenient for families and caregivers.
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold tracking-widest text-teal-800 uppercase">
              Why Choose CareLink
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4 leading-tight">
              A more connected way to care for your loved ones.
            </h2>

            <p className="text-slate-600 leading-8 mt-5">
              From finding a caregiver to managing bookings, CareLink aims
              to make the care journey easier for everyone involved.
            </p>

            <div className="space-y-4 mt-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle size={21} className="text-teal-800 shrink-0" />
                  <span className="text-slate-700 font-medium">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/signup"
              className="inline-flex items-center gap-2 mt-9 bg-slate-900 hover:bg-teal-800 text-white px-7 py-3.5 rounded-xl font-semibold transition"
            >
              Get Started <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 lg:px-10 pb-20">
        <div className="max-w-7xl mx-auto bg-teal-700 rounded-[2rem] px-8 py-14 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            The right care makes all the difference.
          </h2>
          <p className="text-teal-100 mt-4 max-w-2xl mx-auto leading-7">
            Whether you need support for your family or want to make a
            difference as a caregiver, your journey can start here.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 mt-8 bg-white text-teal-800 px-7 py-3.5 rounded-xl font-bold hover:bg-teal-150 transition"
          >
            Join CareLink <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
