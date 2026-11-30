import React from "react";
import { navbarStyles as ns } from "../assets/dummyStyles.js";
import logoImg from "../assets/logo.png";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Home, UserPlus, Users, Calendar, Grid, PlusSquare, List, Menu, X } from "lucide-react";
import { useAuth, useClerk, useUser } from "@clerk/react";

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const NavInnerRef = useRef(null);
    const indicatorRef = useRef(null);

    const location = useLocation();
    const navigate = useNavigate();

    //Clerk
    const clerk = useClerk();
    const { getToken, isLoaded: isAuthLoaded } = useAuth();
    const { isSignedIn, user, isLoaded: userLoaded } = useUser();

    //Sliding Active Indicator logic
    const moveIndicator = useCallback(() => {
        const container = NavInnerRef.current;
        const ind = indicatorRef.current;
        if (!container || !ind) return;

        const active = container.querySelector(".nav-item.active");
        if (!active) {
            ind.style.opacity = "0";
            return;
        }

        const containerRect = container.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();

        const left = activeRect.left - containerRect.left + container.scrollLeft;
        const width = activeRect.width;

        ind.style.transform = `translateX(${left}px)`;
        ind.style.width = `${width}px`;
        ind.style.opacity = "1";
    }, []);

    useLayoutEffect(() => {
        moveIndicator();
        const t = setTimeout(() => {
            moveIndicator();
        }, 120);
        return () => clearTimeout(t);
    }, [location.pathname, moveIndicator]);

    useEffect(() => {
        const container = NavInnerRef.current;
        if (!container) return;

        const onScroll = () => {
            moveIndicator();
        };
        container.addEventListener("scroll", onScroll, { passive: true });

        const ro = new ResizeObserver(() => {
            moveIndicator();
        });
        ro.observe(container);
        if (container.parentElement) ro.observe(container.parentElement);

        window.addEventListener("resize", moveIndicator);

        moveIndicator();

        return () => {
            container.removeEventListener("scroll", onScroll);
            ro.disconnect();
            window.removeEventListener("resize", moveIndicator);
        };
    }, [moveIndicator]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape" && open) setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    //When user signed In, fetch a token and save it in localStorage
    useEffect(() => {
        let mounted = true;
        const storeToken = async () => {
            if (!isAuthLoaded || !userLoaded) return;
            if (!isSignedIn) {
                try {
                    localStorage.removeItem("clerk_token");
                } catch (e) {
                    //ignore any error
                }
                return;
            }
            // User IS signed in and we have the data
            try {
                if (getToken) {
                    const token = await getToken();
                    if (!mounted) return;
                    if (token) {
                        try {
                            localStorage.setItem("clerk_token", token);
                        } catch (e) {
                            console.warn("Failed to load token", e);
                        }
                    }
                }
            } catch (err) {
                console.warn("could not retrieve clerk token", err);
            }
        };
        storeToken();
        return () => {
            mounted = false;
        };
    }, [isSignedIn, isAuthLoaded, userLoaded, getToken]);

    //To Open Clerk
    const handleOpenSignIn = () => {
        if (!clerk || !clerk.openSignIn) {
            console.warn("Clerk is not available");
            return;
        }
        clerk.openSignIn();
        navigate("/h");
    };

    //To SignOut
    const handleSignOut = async () => {
        if (!clerk || !clerk.signOut) {
            console.warn("Clerk is not available");
            return;
        }
        try {
            await clerk.signOut();
        } catch (err) {
            console.error("error signing out", err);
        } finally {
            try {
                localStorage.removeItem("clerk_token");
            } catch (err) {
                //ignore
            }
            navigate("/");
        }
    };

    return (
        <header className={ns.header}>
            <nav className={ns.navContainer}>
                <div className={ns.flexContainer}>
                    <div className={ns.logoContainer}>
                        <img src={logoImg} alt="Logo" className={ns.logoImage} />

                        <Link to='/'>
                            <div className={ns.logoLink}>
                                MediPlus
                            </div>
                            <div className={ns.logoSubtext}>
                                {/* Healthcare Solutions */}
                                Your Health, Our Priority
                            </div>
                        </Link>
                    </div>
                    {/* center Nav  */}

                    <div className={ns.centerNavContainer}>
                        <div className={ns.glowEffect}>
                            <div className={ns.centerNavInner}>
                                <div ref={NavInnerRef} tabIndex={0} className={ns.centerNavScrollContainer}
                                    style={{
                                        WebkitOverflowScrolling: "touch"
                                    }}>
                                    <CenterNavItem
                                        to="/h"
                                        label="Dashboard"
                                        icon={<Home size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/add"
                                        label="Add Doctor"
                                        icon={<UserPlus size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/list"
                                        label="List Doctors"
                                        icon={<Users size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/appointments"
                                        label="Appointments"
                                        icon={<Calendar size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/service-dashboard"
                                        label="Service Dashboard"
                                        icon={<Grid size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/add-service"
                                        label="Add Service"
                                        icon={<PlusSquare size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/list-service"
                                        label="List Services"
                                        icon={<List size={16} />}
                                    />
                                    <CenterNavItem
                                        to="/service-appointments"
                                        label="Service Appointments"
                                        icon={<Calendar size={16} />}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Right Nav  */}
                    <div className={ns.rightContainer}>
                        {/* Auth */}
                        {isSignedIn ? (
                            <button onClick={handleSignOut} className={ns.signOutButton + " " + ns.cursorPointer}>
                                Sign Out
                            </button>
                        ) : (
                            <div className="hidden lg:flex item-center gap-2">
                                <button onClick={handleOpenSignIn} className={ns.loginButton + " " + ns.cursorPointer}>
                                    Login
                                </button>
                            </div>
                        )}
                        {/* mobile toggle */}
                        <button onClick={() => setOpen((v) => !v)}
                            className={ns.mobileMenuButton}
                        >
                            {open ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>

                </div>
                {/* MOBILE MENU */}

                {open && (
                    <div className={ns.mobileOverlay} onClick={() => setOpen(false)} />
                )}
                {open && (
                    <div className={ns.mobileMenuContainer} id="mobile-menu">
                        <div className={ns.mobileMenuInner}>
                            <MobileItem
                                to="/h"
                                label="Dashboard"
                                icon={<Home size={16} />}
                                onClick={() => setOpen(false)}
                            />

                            <MobileItem
                                to="/add"
                                label="Add Doctor"
                                icon={<UserPlus size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <MobileItem
                                to="/list"
                                label="List Doctors"
                                icon={<Users size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <MobileItem
                                to="/appointments"
                                label="Appointments"
                                icon={<Calendar size={16} />}
                                onClick={() => setOpen(false)}
                            />

                            <MobileItem
                                to="/service-dashboard"
                                label="Service Dashboard"
                                icon={<Grid size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <MobileItem
                                to="/add-service"
                                label="Add Service"
                                icon={<PlusSquare size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <MobileItem
                                to="/list-service"
                                label="List Services"
                                icon={<List size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <MobileItem
                                to="/service-appointments"
                                label="Service Appointments"
                                icon={<Calendar size={16} />}
                                onClick={() => setOpen(false)}
                            />
                            <div className={ns.mobileAuthContainer}>
                                {isSignedIn ? (
                                    <button onClick={()=>{
                                        handleSignOut();
                                        setOpen();

                                    }} className={ns.mobileSignOutButton}>
                                        Sign Out

                                    </button>
                                ): (
                                    <div  className="space-y-2">
                                        <button onClick={()=>{
                                            handleOpenSignIn();
                                            setOpen(false);
                                        }} className={ns.mobileLoginButton + "" + ns.cursorPointer}>
                                            Login
                                            
                                        </button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                )}

            </nav>
        </header>
    );
};

export default Navbar;

function CenterNavItem({ to, icon, label }) {
    return (
        <NavLink to={to} end className={({ isActive }) => `nav-item ${isActive ? "active" : ""
            } ${ns.centerNavItemBase} ${isActive ? ns.centerNavItemActive : ns.centerNavItemInactive}`}>
            <span>{icon}</span>
            <span className="font-medium">{label}</span>
        </NavLink>
    );
}

function MobileItem({ to, icon, label, onClick }) {
    return (
        <NavLink
            to={to}
            onClick={onClick}
            className={({ isActive }) => `${ns.mobileItemBase} ${
                isActive ? ns.mobileItemActive : ns.mobileItemInactive
            }`}
        >
            {icon}
            <span className="font-medium text-sm">{label}</span>
        </NavLink>
    );
}