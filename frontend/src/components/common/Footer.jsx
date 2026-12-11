
function Footer() {
  return (
    <footer id="contact" className="bg-slate-900 text-white px-6 py-12">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">

        <div>
          <h2 className="text-2xl font-bold text-teal-400">
            CareLink
          </h2>
          <p className="mt-3 text-slate-300">
            Connecting families with trusted caregivers.
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Quick Links</h3>
          <p>Home</p>
          <p>About Us</p>
          <p>Services</p>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Contact</h3>
          <p>Email: support@carelink.com</p>
          <p>India</p>
        </div>

      </div>

      <p className="text-center text-slate-400 mt-10">
        © 2026 CareLink. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
