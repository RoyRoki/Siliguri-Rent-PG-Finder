import React from 'react';

const ContactPage = () => {
  return (
    <div className="container-custom py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Contact Us</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Get in Touch</h3>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-gray-700">Phone:</span>
                <p className="text-gray-600">+91-9876543210</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Email:</span>
                <p className="text-gray-600">info@siligurirents.com</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">WhatsApp:</span>
                <p className="text-gray-600">+91-9876543210</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Office Hours</h3>
            <div className="space-y-2 text-gray-600">
              <p>Monday - Saturday: 9:00 AM - 7:00 PM</p>
              <p>Sunday: 10:00 AM - 5:00 PM</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Send us a Message</h3>
          <form className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Your Name"
                className="input"
              />
              <input
                type="email"
                placeholder="Your Email"
                className="input"
              />
            </div>
            <input
              type="text"
              placeholder="Subject"
              className="input"
            />
            <textarea
              rows="4"
              placeholder="Your Message"
              className="input"
            ></textarea>
            <button type="submit" className="btn btn-primary">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;