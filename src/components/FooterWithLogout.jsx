import React from "react";

function FooterWithLogout({ onLogout }) {
  return (
    <div className="mt-10 relative">
      <div 
        className="bg-white px-8 sm:px-12 lg:px-16"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)'
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <div className="flex flex-col gap-3 sm:gap-4" style={{ fontFamily: 'Times Roman' }}>
              <a href="https://www.canada.ca/en/social.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Social media</a>
              <a href="https://www.canada.ca/en/government/about.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">About Canada.ca</a>
              <a href="https://www.canada.ca/en/transparency/terms.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Terms and conditions</a>
              <a href="https://www.canada.ca/en/transparency/privacy.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Privacy</a>
              <div className="mt-0">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onLogout) onLogout();
                  }}
                  className="underline text-sm sm:text-base lg:text-lg text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Logout
                </a>
              </div>
            </div>
            <div className="flex justify-end lg:justify-end items-start lg:items-center">
              <img
                src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/wmms-blk.svg"
                alt="Canada wordmark"
                className="w-24 sm:w-28 lg:w-32 h-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FooterWithLogout;
