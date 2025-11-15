import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Car, MapPin, Clock, Shield, Star, Users, CheckCircle, ArrowRight, Truck, CreditCard, MessageCircle, TrendingUp } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <Car className="h-10 w-10 text-primary-600" />,
      title: 'Quick Ride Booking',
      description: 'Book your ride in seconds with our intuitive interface and real-time availability'
    },
    {
      icon: <MapPin className="h-10 w-10 text-primary-600" />,
      title: 'Real-time Tracking',
      description: 'Track your driver\'s location in real-time with live updates and ETA'
    },
    {
      icon: <Clock className="h-10 w-10 text-primary-600" />,
      title: '24/7 Service',
      description: 'Available round the clock for your convenience, anytime, anywhere'
    },
    {
      icon: <Shield className="h-10 w-10 text-primary-600" />,
      title: 'Safe & Secure',
      description: 'Verified drivers and secure payment options with insurance coverage'
    },
    {
      icon: <Star className="h-10 w-10 text-primary-600" />,
      title: 'Rated Drivers',
      description: 'Choose from highly-rated, professional drivers with excellent reviews'
    },
    {
      icon: <Users className="h-10 w-10 text-primary-600" />,
      title: 'Community Driven',
      description: 'Join our growing community of riders and drivers worldwide'
    }
  ];

  const benefits = [
    {
      icon: <MessageCircle className="h-8 w-8 text-green-600" />,
      title: 'Real-time WhatsApp notifications',
      description: 'Stay connected with automated updates for complete order transparency'
    },
    {
      icon: <MapPin className="h-8 w-8 text-blue-600" />,
      title: 'Live order tracking',
      description: 'Follow every order in real time, just like watching your Uber arrive'
    },
    {
      icon: <CreditCard className="h-8 w-8 text-purple-600" />,
      title: 'Automatic payment processing',
      description: 'Hands-free payments with 24/7 transaction capture and settlement'
    }
  ];

  const services = [
    {
      title: 'Passenger Services',
      description: 'Book rides instantly with verified drivers and real-time tracking',
      features: ['Instant booking', 'Live tracking', 'Secure payments', '24/7 support'],
      icon: <Users className="h-12 w-12 text-primary-600" />
    },
    {
      title: 'Driver Services',
      description: 'Earn money by driving passengers with flexible hours and great pay',
      features: ['Flexible hours', 'Competitive rates', 'Easy payments', 'Support system'],
      icon: <Car className="h-12 w-12 text-primary-600" />
    },
    {
      title: 'Enterprise Solutions',
      description: 'Corporate accounts with advanced features and dedicated support',
      features: ['Corporate accounts', 'Bulk booking', 'Analytics dashboard', 'Dedicated support'],
      icon: <Truck className="h-12 w-12 text-primary-600" />
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-secondary-900">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-24 overflow-hidden dark:from-secondary-900 dark:via-secondary-800 dark:to-secondary-900">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight animate-fade-in">
            Transportation in sync with
            <span className="text-primary-400 block">every journey</span>
          </h1>
          <p className="text-xl md:text-2xl mb-12 text-slate-300 max-w-4xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
            EasyRoute delivers smart, connected transportation solutions to help individuals and enterprises 
            transform their mobility experience with cutting-edge technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            {user ? (
              <Link
                to="/ride-request"
                className="bg-primary-600 hover:bg-primary-700 text-white px-10 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                {user.role === 'passenger' ? 'Book a Ride' : 'Find Passengers'}
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-10 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="border-2 border-white text-white hover:bg-white hover:text-slate-900 px-10 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-slate-50 dark:bg-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Make your customers happy to order from you
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Stay where your customers are with automated updates and real-time tracking
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white dark:bg-secondary-700 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="mb-6">{benefit.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                  {benefit.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-secondary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Why Choose EasyRoute?
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              We provide the best transportation experience with cutting-edge technology 
              and exceptional customer service.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-slate-50 dark:bg-secondary-800 p-8 rounded-2xl hover:bg-white dark:hover:bg-secondary-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-100 dark:border-secondary-700"
              >
                <div className="mb-6 bg-white dark:bg-secondary-700 p-3 rounded-xl w-fit">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-slate-50 dark:bg-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Our Services
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Comprehensive transportation solutions for every need
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-white dark:bg-secondary-700 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="mb-6">{service.icon}</div>
                <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-4">
                  {service.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                  {service.description}
                </p>
                <ul className="space-y-3">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-slate-600 dark:text-slate-300">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-white dark:bg-secondary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              How It Works
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Getting started with EasyRoute is simple and straightforward
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="bg-primary-100 dark:bg-primary-900/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/80 transition-colors duration-300">
                <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">1</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Sign Up & Verify
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Create your account and complete the verification process in minutes
              </p>
            </div>
            
            <div className="text-center group">
              <div className="bg-primary-100 dark:bg-primary-900/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/80 transition-colors duration-300">
                <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">2</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Book or Drive
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Request a ride as a passenger or accept rides as a driver
              </p>
            </div>
            
            <div className="text-center group">
              <div className="bg-primary-100 dark:bg-primary-900/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/80 transition-colors duration-300">
                <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">3</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Enjoy the Ride
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Track your journey and rate your experience seamlessly
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-slate-900 text-white dark:bg-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary-400 mb-2">10,000+</div>
              <div className="text-slate-300">Happy Customers</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary-400 mb-2">50,000+</div>
              <div className="text-slate-300">Rides Completed</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary-400 mb-2">4.9★</div>
              <div className="text-slate-300">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-8">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-10 text-primary-100 max-w-3xl mx-auto leading-relaxed">
            Join thousands of users who trust EasyRoute for their daily transportation needs. 
            Transform your mobility experience today.
          </p>
          {!user && (
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link
                to="/register"
                className="bg-white text-primary-600 px-10 py-4 rounded-xl text-lg font-semibold hover:bg-slate-100 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl inline-flex items-center"
              >
                Create Account Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="border-2 border-white text-white hover:bg-white hover:text-primary-600 px-10 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 inline-flex items-center"
              >
                Sign In
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
