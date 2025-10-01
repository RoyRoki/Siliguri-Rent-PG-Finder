import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  PhoneIcon, 
  EnvelopeIcon, 
  MapPinIcon, 
  ClockIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  HeartIcon,
  SparklesIcon,
  ArrowRightIcon,
  StarIcon,
  ShieldCheckIcon,
  LightBulbIcon,
  RocketLaunchIcon
} from '@heroicons/react/24/outline';
import { contactService } from '../../services/contactService';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const contactInfo = [
    {
      icon: PhoneIcon,
      title: 'Phone Support',
      details: ['+91-9876543210', '+91-9876543211'],
      color: 'from-green-500 to-emerald-600',
      description: 'Call us anytime for immediate assistance',
      action: 'Call Now',
      href: 'tel:+919876543210'
    },
    {
      icon: EnvelopeIcon,
      title: 'Email Support',
      details: ['info@siligurirents.com', 'support@siligurirents.com'],
      color: 'from-blue-500 to-cyan-600',
      description: 'Send us an email and we\'ll respond within 24 hours',
      action: 'Send Email',
      href: 'mailto:info@siligurirents.com'
    },
    {
      icon: MapPinIcon,
      title: 'Visit Our Office',
      details: ['Sevoke Road, Siliguri', 'West Bengal 734001'],
      color: 'from-purple-500 to-pink-600',
      description: 'Come visit us at our main office location',
      action: 'Get Directions',
      href: 'https://maps.google.com/?q=Sevoke+Road+Siliguri'
    },
    {
      icon: ClockIcon,
      title: 'Office Hours',
      details: ['Mon-Sat: 9:00 AM - 7:00 PM', 'Sunday: 10:00 AM - 5:00 PM'],
      color: 'from-orange-500 to-red-600',
      description: 'We\'re available during these hours',
      action: 'View Schedule',
      href: '#'
    }
  ];

  const features = [
    {
      icon: ShieldCheckIcon,
      title: 'Secure & Trusted',
      description: 'Your data is protected with enterprise-grade security'
    },
    {
      icon: LightBulbIcon,
      title: 'Expert Guidance',
      description: 'Get professional advice from our experienced team'
    },
    {
      icon: HeartIcon,
      title: 'Customer First',
      description: 'We prioritize your satisfaction above everything else'
    },
    {
      icon: RocketLaunchIcon,
      title: 'Fast Response',
      description: 'Quick turnaround times for all your queries'
    }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Submit message to Firebase
      await contactService.submitMessage(formData);
      
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting message:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative gradient-hero text-white py-20 lg:py-32 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-10"></div>
        
        {/* Enhanced Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-bounce-soft"></div>
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-pulse-slow"></div>
        <div className="absolute top-1/2 right-1/4 w-24 h-24 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-10 w-12 h-12 bg-white/15 rounded-full blur-lg animate-bounce"></div>
        
        {/* Modern Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        <div className="container-custom relative z-10">
          <motion.div 
            className="text-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-8"
              variants={itemVariants}
            >
              <SparklesIcon className="h-5 w-5 text-yellow-300" />
              <span className="text-sm font-medium">We're here to help</span>
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-gradient bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
              variants={itemVariants}
            >
              Contact Us
            </motion.h1>
            <motion.p 
              className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              Get in touch with us for any queries, support, or property assistance. We're here to help you find your perfect home.
            </motion.p>
            
            {/* Quick Action Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              variants={itemVariants}
            >
              <motion.a
                href="tel:+919876543210"
                className="btn-glass btn-lg px-8 py-4 text-lg font-semibold flex items-center gap-3 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PhoneIcon className="h-6 w-6" />
                Call Now
                <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </motion.a>
              
              <motion.a
                href="#contact-form"
                className="btn-outline btn-lg px-8 py-4 text-lg font-semibold flex items-center gap-3 group relative overflow-hidden border-white/30 text-white hover:bg-white hover:text-primary-600"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PaperAirplaneIcon className="h-6 w-6" />
                Send Message
                <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div className="text-center mb-16" variants={itemVariants}>
              <motion.div 
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full border border-primary-200 dark:border-primary-700 mb-6"
                variants={itemVariants}
              >
                <StarIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">Multiple ways to connect</span>
              </motion.div>
              
              <h2 
                className="text-4xl md:text-5xl font-bold mb-4 text-gradient"
                variants={itemVariants}
              >
                Get in Touch
              </h2>
              <p 
                className="text-center text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto"
                variants={itemVariants}
              >
                Multiple ways to reach us - choose what works best for you
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {contactInfo.map((info, index) => (
                <motion.div 
                  key={index}
                  className="group"
                  variants={itemVariants}
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="card card-hover p-8 h-full flex flex-col">
                    <motion.div 
                      className={`bg-gradient-to-br ${info.color} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                    >
                      <info.icon className="h-8 w-8 text-white" />
                    </motion.div>
                    
                    <div className="text-center flex-1">
                      <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-gray-100">{info.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{info.description}</p>
                      
                      <div className="space-y-2 mb-6">
                        {info.details.map((detail, idx) => (
                          <p key={idx} className="text-gray-600 dark:text-gray-400 font-medium">{detail}</p>
                        ))}
                      </div>
                      
                      <motion.a
                        href={info.href}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:from-primary-100 hover:to-primary-200 dark:hover:from-primary-800 dark:hover:to-primary-700 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300 group-hover:scale-105"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {info.action}
                        <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </motion.a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.h2 
              className="text-3xl md:text-4xl font-bold mb-4 text-gradient"
              variants={itemVariants}
            >
              Why Choose Us?
            </motion.h2>
            <motion.p 
              className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto"
              variants={itemVariants}
            >
              We're committed to providing you with the best service and support
            </motion.p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                className="text-center group"
                variants={itemVariants}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-soft border border-gray-200 dark:border-gray-700 group-hover:shadow-lg transition-all duration-300">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{feature.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section id="contact-form" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <motion.div 
              className="text-center mb-16"
              variants={itemVariants}
            >
              <motion.div 
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full border border-primary-200 dark:border-primary-700 mb-6"
                variants={itemVariants}
              >
                <PaperAirplaneIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">Send us a message</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
                Send us a Message
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Have a question or need assistance? We'd love to hear from you.
              </p>
            </motion.div>

            <motion.div 
              className="card p-8 lg:p-12 relative overflow-hidden"
              variants={itemVariants}
            >
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-secondary-100 to-secondary-200 dark:from-secondary-900/20 dark:to-secondary-800/20 rounded-full blur-2xl"></div>
              
              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="flex text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 items-center gap-2">
                      <UserIcon className="h-4 w-4" />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className="input w-full group-hover:border-primary-400 focus:border-primary-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="group">
                    <label className="flex text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 items-center gap-2">
                      <EnvelopeIcon className="h-4 w-4" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email address"
                      className="input w-full group-hover:border-primary-400 focus:border-primary-500 transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="flex text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 items-center gap-2">
                      <DevicePhoneMobileIcon className="h-4 w-4" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      className="input w-full group-hover:border-primary-400 focus:border-primary-500 transition-colors"
                    />
                  </div>
                  <div className="group">
                    <label className="flex text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 items-center gap-2">
                      <LightBulbIcon className="h-4 w-4" />
                      Subject *
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder="What's this about?"
                      className="input w-full group-hover:border-primary-400 focus:border-primary-500 transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="group">
                  <label className="flex text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 items-center gap-2">
                    <ChatBubbleLeftRightIcon className="h-4 w-4" />
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows="6"
                    placeholder="Tell us how we can help you..."
                    className="input w-full resize-none group-hover:border-primary-400 focus:border-primary-500 transition-colors"
                    required
                  ></textarea>
                </div>

                {/* Submit Status */}
                {submitStatus === 'success' && (
                  <motion.div 
                    className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                    <p className="text-green-800 dark:text-green-200 font-medium">
                      Thank you! Your message has been sent successfully. We'll get back to you soon.
                    </p>
                  </motion.div>
                )}

                {submitStatus === 'error' && (
                  <motion.div 
                    className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                    <p className="text-red-800 dark:text-red-200 font-medium">
                      Sorry, there was an error sending your message. Please try again.
                    </p>
                  </motion.div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <ShieldCheckIcon className="h-4 w-4" />
                    <span>Your information is secure and encrypted</span>
                  </div>
                  
                  <motion.button 
                    type="submit" 
                    className="btn btn-primary btn-lg px-12 py-4 text-lg font-semibold group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                    whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <PaperAirplaneIcon className="h-5 w-5 mr-3" />
                        Send Message
                        <ArrowRightIcon className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Quick Contact Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white relative overflow-hidden">
        {/* Enhanced Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-white rounded-full blur-2xl animate-float"></div>
          <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gradient-to-r from-yellow-300 to-orange-300 rounded-full blur-2xl animate-bounce"></div>
          <div className="absolute bottom-1/3 right-1/3 w-16 h-16 bg-gradient-to-r from-blue-300 to-purple-300 rounded-full blur-xl animate-pulse"></div>
        </div>
        
        {/* Modern Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(45deg, white 1px, transparent 1px), linear-gradient(-45deg, white 1px, transparent 1px)`,
            backgroundSize: '30px 30px'
          }}></div>
        </div>
        
        <div className="container-custom relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-8"
              variants={itemVariants}
            >
              <RocketLaunchIcon className="h-5 w-5 text-yellow-300" />
              <span className="text-sm font-medium">24/7 Support Available</span>
            </motion.div>
            
            <motion.h2 
              className="text-4xl md:text-5xl font-bold mb-6"
              variants={itemVariants}
            >
              Need Immediate Assistance?
            </motion.h2>
            <motion.p 
              className="text-xl md:text-2xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              For urgent queries or immediate support, reach out to us directly
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12"
              variants={itemVariants}
            >
              <motion.a
                href="tel:+919876543210"
                className="btn-glass btn-lg px-8 py-4 text-lg font-semibold flex items-center gap-3 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PhoneIcon className="h-6 w-6" />
                Call Now
                <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.a>
              
              <motion.a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass btn-lg px-8 py-4 text-lg font-semibold flex items-center gap-3 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChatBubbleLeftRightIcon className="h-6 w-6" />
                WhatsApp
                <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.a>
              
              <motion.a
                href="mailto:info@siligurirents.com"
                className="btn-glass btn-lg px-8 py-4 text-lg font-semibold flex items-center gap-3 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <EnvelopeIcon className="h-6 w-6" />
                Email Us
                <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.a>
            </motion.div>
            
            {/* Additional Contact Methods */}
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
              variants={itemVariants}
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <ClockIcon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Business Hours</h3>
                <p className="text-blue-100 text-sm">Mon-Sat: 9AM-7PM</p>
                <p className="text-blue-100 text-sm">Sun: 10AM-5PM</p>
              </div>
              
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <GlobeAltIcon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Online Support</h3>
                <p className="text-blue-100 text-sm">24/7 Chat Support</p>
                <p className="text-blue-100 text-sm">Live Help Available</p>
              </div>
              
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MapPinIcon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Visit Us</h3>
                <p className="text-blue-100 text-sm">Sevoke Road</p>
                <p className="text-blue-100 text-sm">Siliguri, WB</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;