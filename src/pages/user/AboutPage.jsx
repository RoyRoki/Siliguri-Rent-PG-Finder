import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Removed unused Heroicons imports - now using Lucide React icons
import { 
  Target, 
  Rocket, 
  HandHeart, 
  Monitor, 
  Home as HomeLucide,
  Users,
  Heart,
  Shield,
  Phone,
  MapPin,
  Star,
  CheckCircle
} from 'lucide-react';

// Banner data with storytelling narrative for About page
const bannerData = [
  {
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1973&q=80',
    title: 'Our Story Begins',
    subtitle: 'Born from a simple need: making home-finding in Siliguri effortless, transparent, and trustworthy'
  },
  {
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    title: 'The Challenge We Faced',
    subtitle: 'Students and professionals struggling to find quality accommodation without middlemen or hidden costs'
  },
  {
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    title: 'Our Solution',
    subtitle: 'A platform that connects you directly with verified property owners in your preferred locations'
  },
  {
    image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    title: 'Community First',
    subtitle: 'Built by locals who understand Siliguri\'s unique housing landscape and your specific needs'
  },
  {
    image: 'https://images.unsplash.com/photo-1560184897-ae75f418493e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    title: 'Your Success is Our Story',
    subtitle: 'Every successful match, every happy tenant, every satisfied owner - that\'s what drives us forward'
  }
];

const AboutPage = () => {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Auto-rotate banner images and text
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => 
        (prevIndex + 1) % bannerData.length
      );
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, []);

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

  // Our story-driven values
  const storyValues = [
    {
      icon: Shield,
      title: 'Trust Through Verification',
      description: 'We personally visit and verify every property because we believe your peace of mind is priceless. No fake listings, no disappointments.',
      color: 'from-green-500 to-emerald-600',
      story: 'When Priya moved to Siliguri for her first job, she was scammed by fake property listings. We vowed to never let that happen again.'
    },
    {
      icon: Phone,
      title: 'Direct Connection, Real Relationships',
      description: 'Skip the middlemen. Talk directly to property owners, build relationships, and negotiate fair terms without hidden fees.',
      color: 'from-blue-500 to-cyan-600',
      story: 'Raj found his perfect PG through a direct conversation with the owner. They\'re still friends today, two years later.'
    },
    {
      icon: MapPin,
      title: 'Locations That Matter',
      description: 'We know Siliguri like the back of our hand. Every location is chosen for its convenience, safety, and community vibe.',
      color: 'from-purple-500 to-pink-600',
      story: 'Our founder grew up near Sevoke Road. He knows which areas are perfect for students, which for working professionals.'
    },
    {
      icon: Heart,
      title: 'Your Home, Your Story',
      description: 'Every search is personal. We don\'t just find you a place to stay; we help you find a place to call home.',
      color: 'from-red-500 to-pink-600',
      story: 'When Ankit\'s family visited him in his new PG, they were amazed. "This feels like home," his mother said with tears in her eyes.'
    },
    {
      icon: Users,
      title: 'Community That Cares',
      description: 'We\'re not just a platform; we\'re your neighbors. We understand Siliguri\'s unique challenges because we live them too.',
      color: 'from-indigo-500 to-purple-600',
      story: 'During the pandemic, we helped 200+ students find emergency accommodation when their PGs closed. That\'s what community means.'
    },
    {
      icon: HomeLucide,
      title: 'Quality That Lasts',
      description: 'We set high standards because we believe everyone deserves a safe, comfortable place to live, regardless of their budget.',
      color: 'from-orange-500 to-red-600',
      story: 'Our quality checks have prevented countless issues. When we say a property is good, you can trust it with your family.'
    }
  ];

  // Our journey timeline
  const journeyTimeline = [
    {
      year: '2020',
      title: 'The Problem We Saw',
      description: 'Students and professionals in Siliguri struggled with unreliable brokers, fake listings, and hidden costs. We knew there had to be a better way.',
      icon: Target
    },
    {
      year: '2021',
      title: 'The First Steps',
      description: 'We started by personally visiting properties, building relationships with owners, and creating a small network of verified listings.',
      icon: Rocket
    },
    {
      year: '2022',
      title: 'Building Trust',
      description: 'Word spread through the community. Students told their friends, professionals recommended us to colleagues. Trust became our foundation.',
      icon: HandHeart
    },
    {
      year: '2023',
      title: 'Digital Transformation',
      description: 'We launched our online platform, making it easier than ever to find and connect with property owners while maintaining our personal touch.',
      icon: Monitor
    },
    {
      year: '2024',
      title: 'Growing Together',
      description: 'Today, we\'ve helped thousands find their perfect home. But we\'re still the same local team, still visiting properties, still caring.',
      icon: HomeLucide
    }
  ];

  // Customer success stories
  const successStories = [
    {
      name: 'Priya Sharma',
      role: 'Software Engineer',
      location: 'Sevoke Road',
      story: 'I was skeptical after being scammed before. But Siliguri Rentals verified everything personally. My PG owner even helped me with local tips!',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      rating: 5
    },
    {
      name: 'Raj Kumar',
      role: 'MBA Student',
      location: 'Hill Cart Road',
      story: 'Found my perfect study environment through direct contact with the owner. No broker fees, no hidden costs. Just honest, transparent service.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      rating: 5
    },
    {
      name: 'Ankit Singh',
      role: 'Banking Professional',
      location: 'Pradhan Nagar',
      story: 'The team understood exactly what I needed. They didn\'t just show me properties; they showed me a community where I could thrive.',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      rating: 5
    }
  ];

  const stats = [
    { number: '500+', label: 'Properties Listed' },
    { number: '1000+', label: 'Happy Customers' },
    { number: '50+', label: 'Prime Locations' },
    { number: '24/7', label: 'Customer Support' }
  ];

  return (
    <div className="min-h-screen">
      {/* Dynamic Banner Section */}
      <section className="relative h-[60vh] text-white overflow-hidden">
        {/* Banner Image Background with Auto-rotation */}
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.img 
              key={currentBannerIndex}
              src={bannerData[currentBannerIndex].image}
              alt={`About Siliguri Rentals Banner ${currentBannerIndex + 1}`}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/70 to-blue-900/80"></div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-10"></div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-bounce-soft"></div>
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-pulse-slow"></div>
        
        {/* Banner Navigation Dots */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {bannerData.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBannerIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentBannerIndex 
                  ? 'bg-white scale-125' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
        
        <div className="container-custom relative z-10 h-full flex items-center">
          <motion.div 
            className="text-center w-full"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBannerIndex}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <motion.h1 
                  className="text-3xl md:text-5xl lg:text-6xl font-black mb-4 text-gradient bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent tracking-tight leading-tight"
                  style={{ fontFamily: "'Inter', 'SF Pro Display', 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif" }}
            >
                  {bannerData[currentBannerIndex].title}
            </motion.h1>
            <motion.p 
                  className="text-lg md:text-xl mb-8 text-blue-100 max-w-3xl mx-auto leading-relaxed"
            >
                  {bannerData[currentBannerIndex].subtitle}
            </motion.p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-6xl mx-auto"
          >
            <motion.div className="text-center mb-16" variants={itemVariants}>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
                Our Story
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl mx-auto">
                Every great platform starts with a simple problem and a passionate solution
              </p>
            </motion.div>

            {/* Journey Timeline */}
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500 to-secondary-500 transform md:-translate-x-0.5"></div>
              
              {journeyTimeline.map((milestone, index) => (
                <motion.div
                  key={index}
                  className={`relative flex items-center mb-12 ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
              variants={itemVariants}
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  {/* Timeline dot */}
                  <div className="absolute left-6 md:left-1/2 w-4 h-4 bg-primary-500 rounded-full transform md:-translate-x-2 z-10 border-4 border-white dark:border-gray-800"></div>
                  
                  {/* Content */}
                  <div className={`ml-16 md:ml-0 md:w-1/2 ${
                    index % 2 === 0 ? 'md:pr-8' : 'md:pl-8'
                  }`}>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mr-4">
                          <milestone.icon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <span className="text-primary-600 font-bold text-lg">{milestone.year}</span>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                            {milestone.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-center mb-4 text-gradient"
              variants={itemVariants}
            >
              What Drives Us
            </motion.h2>
            <motion.p 
              className="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg max-w-3xl mx-auto"
              variants={itemVariants}
            >
              These aren't just features - they're the stories and values that shape everything we do
            </motion.p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {storyValues.map((value, index) => (
                <motion.div 
                  key={index}
                  className="group"
                  variants={itemVariants}
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="card card-hover p-8 h-full">
                    <motion.div 
                      className={`bg-gradient-to-br ${value.color} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl`}
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <value.icon className="h-8 w-8 text-white" />
                    </motion.div>
                    <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100 text-center">
                      {value.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-center">
                      {value.description}
                    </p>
                    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg border-l-4 border-primary-500">
                      <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                        "{value.story}"
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Customer Success Stories Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-center mb-4 text-gradient"
              variants={itemVariants}
            >
              Stories That Matter
            </motion.h2>
            <motion.p 
              className="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Real people, real stories, real impact. These are the moments that make our work meaningful.
            </motion.p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {successStories.map((story, index) => (
                <motion.div 
                  key={index}
                  className="group"
                  variants={itemVariants}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="card card-hover p-8 h-full">
                    <div className="flex items-center mb-6">
                      <img 
                        src={story.image} 
                        alt={story.name}
                        className="w-16 h-16 rounded-full object-cover mr-4"
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {story.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {story.role} • {story.location}
                        </p>
                        <div className="flex items-center mt-1">
                          {[...Array(story.rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <blockquote className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                      "{story.story}"
                    </blockquote>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-white rounded-full blur-2xl animate-float"></div>
        </div>
        
        <div className="container-custom relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-center mb-16"
              variants={itemVariants}
            >
              Our Impact
            </motion.h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div 
                  key={index}
                  className="text-center"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                    <div className="text-4xl md:text-5xl font-bold mb-2 text-gradient bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                      {stat.number}
                    </div>
                    <div className="text-blue-100 font-medium">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Our Team Story Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-6xl mx-auto"
          >
            <motion.div className="text-center mb-16" variants={itemVariants}>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
                The People Behind the Platform
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl mx-auto">
                We're not just a tech company - we're your neighbors, friends, and fellow Siliguri residents who care about your housing journey.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <motion.div variants={itemVariants}>
                <div className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-gray-800 dark:to-gray-700 p-8 rounded-2xl">
                  <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
                    Our Founder's Story
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
                    "I moved to Siliguri in 2019 for my first job. I spent weeks looking for a decent PG, dealing with unreliable brokers and fake listings. 
                    When I finally found a good place, I realized how broken the system was. That's when I decided to build something better."
                  </p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                    - Arjun, Founder & CEO
                  </p>
                </div>
              </motion.div>

              <motion.div variants={itemVariants}>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Local Knowledge</h4>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Our team knows every street, every neighborhood, every hidden gem in Siliguri.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Heart className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Personal Touch</h4>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        We personally visit every property and maintain relationships with every owner.
                      </p>
                    </div>
              </div>
              
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Quality Commitment</h4>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        We set high standards because we believe everyone deserves a safe, comfortable home.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-secondary-600 via-secondary-700 to-secondary-800 text-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-white rounded-full blur-2xl animate-float"></div>
        </div>
        
        <div className="container-custom text-center relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold mb-6"
              variants={itemVariants}
            >
              Your Story Starts Here
            </motion.h2>
            <motion.p 
              className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              Every great journey begins with a single step. Let us help you take that step towards finding your perfect home in Siliguri.
            </motion.p>
            <motion.div 
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-10 max-w-2xl mx-auto"
              variants={itemVariants}
            >
              <p className="text-lg text-blue-100 italic">
                "The best part about our platform isn't just finding a place to live - it's finding a place where you can truly belong."
              </p>
              <p className="text-sm text-blue-200 mt-2">- Our Community</p>
            </motion.div>
            <motion.div variants={itemVariants}>
              <motion.button 
                className="btn-glass btn-lg px-12 py-4 text-lg font-semibold shadow-2xl group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Begin Your Journey
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.button>
            </motion.div>
          </motion.div>
      </div>
      </section>
    </div>
  );
};

export default AboutPage;