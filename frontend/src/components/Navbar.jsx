
import React from 'react'
import {navbarStyles} from '../assets/dummyStyles.js'
import { Link, Links } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SignedIn, SignedOut, useClerk, UserButton } from '@clerk/clerk-react';
import { Menu, User, X } from 'lucide-react';
import logo from '../assets/logo.png'
import { Key } from 'lucide-react';


const Navbar = () => {
  const STORAGE_KEY = "doctorToken_v1";

  const [isOpen, setIsOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isDoctorLoggedIn, setIsDoctorLoggedIn] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const location = useLocation();
  const navRef = useRef(null);
  const clerk = useClerk();
  const navigate = useNavigate();

//Hide and show navbar on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setShowNavbar(false);
      } else {
        setShowNavbar(true);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  //sync the doctor Login state

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setIsDoctorLoggedIn(Boolean(e.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
//Close the toggle Menu for mobile when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && navRef.current && !navRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);



    const navItems = [
    { label: "Home", href: "/" },
    { label: "Doctors", href: "/doctors" },
    { label: "Services", href: "/services" },
    { label: "Appointments", href: "/appointments" },
    { label: "Contact", href: "/contact" },
  ];


  return (
   <>
   {/*
     navbarStyles.navbarBorder is a purely decorative 2px animated gradient
     strip (see the .navbar-border CSS rule). It must NOT wrap <nav>, because
     giving it an explicit CSS height of 2px collapses the layout space
     reserved for its children to 2px — the sticky <nav> below (real height
     ~80px via h-20) then visually overflows that 2px box, so the page
     content that follows starts right after those 2px and overlaps/hides
     behind the navbar. Rendering it as an empty sibling strip instead keeps
     its own 2px of layout space, while <nav> gets to reserve its own real
     (h-20) height in the document flow.
   */}
   <div className={navbarStyles.navbarBorder}></div>
    <nav ref={navRef} className={`${navbarStyles.navbarContainer} ${showNavbar ? navbarStyles.navbarVisible : navbarStyles.navbarHidden}`}>

      <div className={navbarStyles.contentWrapper}>
        <div className={navbarStyles.flexContainer}>
          <Link to="/" className={navbarStyles.logoLink}>

          <div className={navbarStyles.logoContainer}>
            <div className={navbarStyles.logoImageWrapper}>
              <img  src={logo} alt="Logo" className={navbarStyles.logoImage} />
            </div>
          </div>
          <div className={navbarStyles.logoTextContainer}>
          <h1 className={navbarStyles.logoTitle}>MediPlus</h1>
          <p className={navbarStyles.logoSubtitle}>Your Health, Our Priority</p>
          </div>
          </Link>
          <div className={navbarStyles.desktopNav}>
            <div className={navbarStyles.navItemsContainer}>
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link key={item.href} to={item.href} className={`${navbarStyles.navItem} ${isActive ? navbarStyles.navItemActive : navbarStyles.navItemInactive}`}>
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          {/*right side of the navbar*/}
          <div className={navbarStyles.rightContainer}>
            <SignedOut>

              <Link to="/doctor-admin/login" className={navbarStyles.doctorAdminButton}>
                <User className={navbarStyles.doctorAdminIcon} />
                <span className={navbarStyles.doctorAdminText}>Doctor Admin</span>
              </Link>

              {/*patient login button*/}

              <button onClick ={() => clerk.openSignIn()}
               className={navbarStyles.loginButton}>
               <Key className={navbarStyles.LoginIcon} />
               Login
              </button>
            </SignedOut>

            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>  
            {/* to toggle the mobile menu */}
            <button onClick={() => setIsOpen(!isOpen)} className={navbarStyles.mobileToggle}>
              {isOpen ?(
                <X className={navbarStyles.toggleIcon} />
              ):(
                <Menu className={navbarStyles.toggleIcon} />
              )}
            </button>
          </div>

        </div>

        {/*Mobile Navigation Menu*/}

        {isOpen && (
          <div className={navbarStyles.mobileMenu}>
            {navItems.map((item, idx) => {
              const isActive = location.pathname === item.href;
              return (
                <Link key={idx} to={item.href} onClick={() => setIsOpen(false)} className={`${navbarStyles.mobileMenuItem} ${isActive ? navbarStyles.mobileMenuItemActive : navbarStyles.mobileMenuItemInactive}`}>
                  {item.label}
                </Link>
              )
            })}

            <SignedOut>
              <Link to="/doctor-admin/login" onClick={() => setIsOpen(false)} className={navbarStyles.mobileDoctorAdminButton}>
                
                Doctor Admin
              </Link>
              <div className = {navbarStyles.mobileLoginContainer}>
                <button onClick ={() => {clerk.openSignIn(); setIsOpen(false);}} className={navbarStyles.mobileLoginButton}>
                  <Key className={navbarStyles.mobileLoginIcon} />
                  Login
                </button>
              </div>
            </SignedOut>
          </div>
        )}

      </div>

      <style>{navbarStyles.animationStyles}</style>
        
    </nav>

   </>
  )
}

export default Navbar