import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-10">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* LEFT */}
        <p className="text-sm">
          © {new Date().getFullYear()} Urban Services. All rights reserved.
        </p>

        {/* CENTER */}
        <p className="text-sm font-medium">
          Created by <span className="text-white">Ankit Prajapat</span>
        </p>

        {/* RIGHT */}
        <div className="flex gap-4 text-sm">
          <a href="#" className="hover:text-white transition">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-white transition">
            Terms
          </a>
          <a href="#" className="hover:text-white transition">
            Support
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
