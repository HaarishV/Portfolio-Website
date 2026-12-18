import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const projects = [
  {
    title: "FitCoach AI",
    category: "Full-Stack AI Fitness",
    tools:
      "Personalized Workout AI, User Authentication, Backend APIs, Live Deployment",
    image: "/images/project-fitcoach.svg",
    alt: "FitCoach AI personalized fitness application preview",
    link: "https://github.com/Haarish-23013963",
  },
  {
    title: "PresenceTrack",
    category: "Computer Vision & AI",
    tools:
      "Python, YOLOv8, Face Recognition, OpenCV, PyTorch, Firebase Firestore",
    image: "/images/project-presencetrack.svg",
    alt: "PresenceTrack AI-based real-time attendance system preview",
    link: "https://github.com/Haarish-23013963",
  },
  {
    title: "DSA & AI Certifications",
    category: "Problem Solving & Cloud",
    tools:
      "150+ LeetCode/HackerRank, CodeChef Top 10%, Unstop #92, Google Cloud Vertex AI, IBM, Infosys",
    image: "/images/project-certifications.svg",
    alt: "Competitive programming and AI certifications summary",
    link: "https://leetcode.com/u/haarishvijay/",
  },
];

const Work = () => {
  useGSAP(() => {
    function getTranslateX() {
      const box = document.getElementsByClassName("work-box");
      const container = document.querySelector(".work-container");
      if (!box.length || !container || !box[0].parentElement) return 0;
      const rectLeft = container.getBoundingClientRect().left;
      const rect = box[0].getBoundingClientRect();
      const parentWidth = box[0].parentElement.getBoundingClientRect().width;
      const padding: number =
        parseInt(window.getComputedStyle(box[0]).padding) / 2 || 0;
      return Math.max(
        0,
        rect.width * box.length - (rectLeft + parentWidth) + padding
      );
    }

    const box = document.getElementsByClassName("work-box");
    if (!box.length) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".work-section",
          start: "top top",
          end: () => `+=${getTranslateX()}`,
          scrub: true,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "work",
        },
      });

      timeline.to(".work-flex", {
        x: () => -getTranslateX(),
        ease: "none",
        invalidateOnRefresh: true,
      });

      return () => {
        timeline.kill();
        ScrollTrigger.getById("work")?.kill();
      };
    });

    const refreshTriggers = () => {
      ScrollTrigger.refresh();
    };

    const images = Array.from(
      document.querySelectorAll<HTMLImageElement>(".work-section img")
    );
    const pendingImages = images.filter((img) => !img.complete);
    pendingImages.forEach((img) => {
      img.addEventListener("load", refreshTriggers, { once: true });
      img.addEventListener("error", refreshTriggers, { once: true });
    });

    window.addEventListener("load", refreshTriggers);
    document.fonts?.ready.then(refreshTriggers);
    const rafId = requestAnimationFrame(refreshTriggers);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("load", refreshTriggers);
      pendingImages.forEach((img) => {
        img.removeEventListener("load", refreshTriggers);
        img.removeEventListener("error", refreshTriggers);
      });
      mm.revert();
    };
  }, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage
                image={project.image}
                alt={project.alt}
                link={project.link}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
