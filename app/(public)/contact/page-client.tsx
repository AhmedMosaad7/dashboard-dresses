"use client";

import { useState, useEffect } from "react";
import { MapPin, Phone, Clock, Navigation, MessageCircle } from "lucide-react";

interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
}

export default function ContactPageClient() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await fetch("/api/public/branches");
        const data = await res.json();
        if (data.success) {
          setBranches(data.data);
          // Select first branch with coordinates by default
          const branchWithLocation = data.data.find(
            (b: Branch) => b.latitude && b.longitude
          );
          if (branchWithLocation) {
            setSelectedBranch(branchWithLocation);
          } else if (data.data.length > 0) {
            setSelectedBranch(data.data[0]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch branches:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBranches();
  }, []);

  const openInGoogleMaps = (branch: Branch) => {
    if (branch.latitude && branch.longitude) {
      window.open(
        `https://www.google.com/maps?q=${branch.latitude},${branch.longitude}`,
        "_blank"
      );
    }
  };

  const getGoogleMapsEmbedUrl = (branch: Branch) => {
    if (branch.latitude && branch.longitude) {
      return `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${branch.latitude},${branch.longitude}&zoom=15`;
    }
    // Fallback to address search if no coordinates
    return `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(branch.address)}&zoom=15`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/10 to-muted/20 py-16 lg:py-24">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Visit Our Branches
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find the nearest Menna Dresses location and experience our stunning collection in person.
            Our friendly team is ready to help you find your perfect dress.
          </p>
        </div>
      </section>

      {/* Branches Section */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse p-6 bg-muted rounded-2xl">
                    <div className="h-6 bg-muted-foreground/20 rounded w-1/3 mb-4" />
                    <div className="h-4 bg-muted-foreground/20 rounded w-2/3 mb-2" />
                    <div className="h-4 bg-muted-foreground/20 rounded w-1/2" />
                  </div>
                ))}
              </div>
              <div className="h-96 bg-muted rounded-2xl animate-pulse" />
            </div>
          ) : branches.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Branches Available</h2>
              <p className="text-muted-foreground">
                Please check back later for our branch locations.
              </p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Branch List */}
              <div className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">Our Locations</h2>
                {branches.map((branch) => (
                  <div
                    key={branch._id}
                    onClick={() => setSelectedBranch(branch)}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedBranch?._id === branch._id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-white hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-3">
                          {branch.name}
                        </h3>
                        
                        <div className="space-y-2">
                          <div className="flex items-start gap-3 text-sm">
                            <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            <span className="text-muted-foreground">{branch.address}</span>
                          </div>
                          
                          <div className="flex items-center gap-3 text-sm">
                            <Phone className="h-4 w-4 text-primary shrink-0" />
                            <a 
                              href={`tel:${branch.phone}`}
                              className="text-foreground hover:text-primary transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {branch.phone}
                            </a>
                          </div>
                          
                          <div className="flex items-center gap-3 text-sm">
                            <Clock className="h-4 w-4 text-primary shrink-0" />
                            <span className="text-muted-foreground">10:00 AM - 10:00 PM</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2 ml-4">
                        {branch.latitude && branch.longitude && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openInGoogleMaps(branch);
                            }}
                            className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary hover:text-white transition-colors"
                          >
                            <Navigation className="h-4 w-4" />
                            Directions
                          </button>
                        )}
                        <a
                          href={`https://wa.me/${branch.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi! I'd like to visit your ${branch.name} branch.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2 px-3 py-2 bg-green-500/10 text-green-600 rounded-lg text-sm font-medium hover:bg-green-500 hover:text-white transition-colors"
                        >
                          <MessageCircle className="h-4 w-4" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map */}
              <div className="lg:sticky lg:top-24 h-fit">
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h3 className="font-semibold">
                      {selectedBranch ? selectedBranch.name : "Select a Branch"}
                    </h3>
                    {selectedBranch && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedBranch.address}
                      </p>
                    )}
                  </div>
                  
                  <div className="aspect-[4/3] bg-muted">
                    {selectedBranch ? (
                      <iframe
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        src={getGoogleMapsEmbedUrl(selectedBranch)}
                        title={`${selectedBranch.name} location on Google Maps`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <MapPin className="h-12 w-12 mx-auto mb-2" />
                          <p>Select a branch to view on map</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedBranch?.latitude && selectedBranch?.longitude && (
                    <div className="p-4 bg-muted/30">
                      <button
                        onClick={() => selectedBranch && openInGoogleMaps(selectedBranch)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors"
                      >
                        <Navigation className="h-5 w-5" />
                        Get Directions in Google Maps
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-12 lg:py-16 bg-gradient-to-br from-card to-secondary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Get in Touch</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Have questions? We&apos;re here to help! Reach out to us through any of these channels.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* WhatsApp */}
            <a
              href="https://wa.me/201143418216"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 bg-white rounded-2xl border border-border hover:border-primary/50 hover:shadow-lg transition-all text-center"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-colors">
                <MessageCircle className="h-7 w-7 text-green-500 group-hover:text-white" />
              </div>
              <h3 className="font-semibold mb-2">WhatsApp</h3>
              <p className="text-sm text-muted-foreground">
                Chat with us for quick responses
              </p>
            </a>

            {/* Phone */}
            <a
              href="tel:+201143418216"
              className="group p-6 bg-white rounded-2xl border border-border hover:border-primary/50 hover:shadow-lg transition-all text-center"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <Phone className="h-7 w-7 text-primary group-hover:text-white" />
              </div>
              <h3 className="font-semibold mb-2">Call Us</h3>
              <p className="text-sm text-muted-foreground">
                +20 114 341 8216
              </p>
            </a>

            {/* Visit */}
            <div className="p-6 bg-white rounded-2xl border border-border text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                <Clock className="h-7 w-7 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">Working Hours</h3>
              <p className="text-sm text-muted-foreground">
                Daily: 07:00 PM - 10:00 PM
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

