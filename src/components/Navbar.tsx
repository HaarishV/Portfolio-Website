import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
export let smoother: ScrollSmoother | undefined;

const Navbar = () => {
  useEffect(() => {
    const syncSmoother = () => {
      if (window.innerWidth < 768) {
        if (smoother) {
          smoother.kill();
          smoother = undefined;
        }
        document.body.style.removeProperty("height");
        document.body.style.overflowY = "auto";
        ScrollTrigger.refresh();
        return;
      }

      if (!smoother) {
        smoother = ScrollSmoother.create({
          wrapper: "#smooth-wrapper",
          content: "#smooth-content",
          smooth: 1.7,
          speed: 1.7,
          effects: true,
          autoResize: true,
          ignoreMobileResize: true,
        });

        smoother.scrollTop(0);
        const isMainActive = document
          .getElementsByTagName("main")[0]
          ?.classList.contains("main-active");
        smoother.paused(!isMainActive);
      }
      ScrollSmoother.refresh(true);
    };

    syncSmoother();

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const floatingEl =
        document.querySelector<HTMLElement>(".hero-floating-name");
      const anchorEl = document.querySelector<HTMLElement>(
        ".landing-name-anchor"
      );
      const targetEl = document.querySelector<HTMLElement>(".navbar-title");
      const heroEl = document.getElementById("landingDiv");
      const containerEl =
        document.querySelector<HTMLElement>(".landing-container");
      const helloEl = document.querySelector<HTMLElement>(".landing-intro h2");

      if (!floatingEl || !anchorEl || !targetEl || !heroEl || !containerEl) {
        return;
      }

      const getMetrics = () => {
        const anchorRect = anchorEl.getBoundingClientRect();
        const containerRect = containerEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        const startX = anchorRect.left;
        const startY = anchorRect.top - containerRect.top;

        const startFont = parseFloat(getComputedStyle(anchorEl).fontSize) || 40;
        const targetFont =
          parseFloat(getComputedStyle(targetEl).fontSize) || 16;
        const endScale = targetFont / startFont;

        const endX = targetRect.left;
        const scaledHeight = anchorRect.height * endScale;
        const endY =
          targetRect.top +
          Math.max(0, (targetRect.height - scaledHeight) / 2);

        return { startX, startY, endX, endY, endScale };
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: "70% top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        floatingEl,
        {
          x: () => getMetrics().startX,
          y: () => getMetrics().startY,
          scale: 1,
          opacity: 1,
        },
        {
          x: () => getMetrics().endX,
          y: () => getMetrics().endY,
          scale: () => getMetrics().endScale,
          opacity: 0.78,
          ease: "none",
        },
        0
      );

      if (helloEl) {
        tl.fromTo(
          helloEl,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -12, ease: "none" },
          0
        );
      }

      return () => {
        tl.kill();
      };
    });

    const onFontsReady = () => {
      ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(onFontsReady);

    const links = document.querySelectorAll(".header ul a");
    const onLinkClick = (e: Event) => {
      if (window.innerWidth > 1024 && smoother) {
        e.preventDefault();
        const elem = e.currentTarget as HTMLAnchorElement;
        const section = elem.getAttribute("data-href");
        smoother.scrollTo(section, true, "top top");
      }
    };
    links.forEach((elem) => {
      elem.addEventListener("click", onLinkClick);
    });

    window.addEventListener("resize", syncSmoother);

    return () => {
      mm.revert();
      window.removeEventListener("resize", syncSmoother);
      links.forEach((elem) => {
        elem.removeEventListener("click", onLinkClick);
      });
      if (smoother) {
        smoother.kill();
        smoother = undefined;
      }
    };
  }, []);

  const handleNameClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (smoother) {
      smoother.scrollTo(0, true);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <div className="header">
        <span className="navbar-title" aria-hidden="true">
          Haarish Vijayakumar
        </span>
        <ul>
          <li>
            <a data-href="#about" href="#about">
              <HoverLinks text="ABOUT" />
            </a>
          </li>
          <li>
            <a data-href="#work" href="#work">
              <HoverLinks text="WORK" />
            </a>
          </li>
          <li>
            <a data-href="#contact" href="#contact">
              <HoverLinks text="CONTACT" />
            </a>
          </li>
        </ul>
      </div>

      <a
        href="/#"
        className="hero-floating-name"
        data-cursor="disable"
        onClick={handleNameClick}
      >
        HAARISH
        <br />
        <span>VIJAYAKUMAR</span>
      </a>

      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
