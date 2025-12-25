import { Car, Package, Clock, Moon, Sun, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { PRICING } from '@/types';

const Index = () => {
  return (
    <div className="min-h-screen gradient-surface">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Car className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">CampusRun</span>
          </div>
          <Link to="/admin">
            <Button variant="ghost" size="sm">Admin</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="container max-w-lg mx-auto text-center animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Fast & Reliable
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            Safe Campus Rides & Town Errands
          </h1>
          
          <p className="text-lg text-muted-foreground mb-8">
            Day and night service. Fixed prices. No bargaining. Just reliable transport when you need it.
          </p>

          <Link to="/request">
            <Button variant="hero" size="xl" className="w-full sm:w-auto">
              Request a Ride or Errand
            </Button>
          </Link>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-12 px-4">
        <div className="container max-w-lg mx-auto">
          <h2 className="font-display text-2xl font-bold text-foreground text-center mb-8">
            Our Services
          </h2>
          
          <div className="grid gap-4">
            {/* Passenger Ride Card */}
            <div className="bg-card rounded-2xl p-6 shadow-soft border border-border animate-fade-in">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Car className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-1">
                    Passenger Rides
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Safe rides around campus and to town locations
                  </p>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-accent" />
                      <span className="text-foreground font-medium">₦{PRICING.passenger.day}</span>
                      <span className="text-muted-foreground">day</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Moon className="w-4 h-4 text-primary" />
                      <span className="text-foreground font-medium">₦{PRICING.passenger.night}</span>
                      <span className="text-muted-foreground">night</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Errand Card */}
            <div className="bg-card rounded-2xl p-6 shadow-soft border border-border animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-1">
                    Errands
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    We pick up and deliver items for you
                  </p>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-accent" />
                      <span className="text-foreground font-medium">₦{PRICING.errand.day}</span>
                      <span className="text-muted-foreground">day</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Moon className="w-4 h-4 text-primary" />
                      <span className="text-foreground font-medium">₦{PRICING.errand.night}</span>
                      <span className="text-muted-foreground">night</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 px-4">
        <div className="container max-w-lg mx-auto">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Safe</p>
            </div>
            <div className="p-4">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <p className="text-sm font-medium text-foreground">24/7</p>
            </div>
            <div className="p-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Fast</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 px-4 bg-secondary/50">
        <div className="container max-w-lg mx-auto">
          <h2 className="font-display text-2xl font-bold text-foreground text-center mb-8">
            How It Works
          </h2>
          
          <div className="space-y-4">
            {[
              { step: 1, title: 'Submit Request', desc: 'Fill out the form with your details' },
              { step: 2, title: 'WhatsApp Confirmation', desc: "We'll contact you to confirm" },
              { step: 3, title: 'Rider Assigned', desc: 'A rider will be on the way' },
            ].map((item) => (
              <div key={item.step} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="container max-w-lg mx-auto text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-4">
            Ready to Go?
          </h2>
          <p className="text-muted-foreground mb-6">
            Submit your request now and we'll get back to you on WhatsApp.
          </p>
          <Link to="/request">
            <Button variant="cta" size="lg">
              Request Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container max-w-lg mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg gradient-hero flex items-center justify-center">
              <Car className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground">CampusRun</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 CampusRun. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
