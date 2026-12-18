import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container" id="career">
      <div className="career-container">
        <h2>
          Education <span>&amp;</span>
          <br /> milestones
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>AVP Trust National Matriculation Hr.Sec.School</h4>
                <h5>Secondary School • 89.6%</h5>
              </div>
              <h3>2021</h3>
            </div>
            <p>
              Completed 2020–2021 secondary schooling with 89.6%, establishing a
              strong academic foundation in mathematics and science.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Cheyur High School</h4>
                <h5>Higher Secondary • 84.6%</h5>
              </div>
              <h3>2023</h3>
            </div>
            <p>
              Completed 2022–2023 higher secondary education with 84.6%,
              strengthening analytical problem-solving and computing skills.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Saveetha Engineering College, Chennai</h4>
                <h5>B.Tech AI &amp; Data Science • CGPA: 8.03</h5>
              </div>
              <h3>2027</h3>
            </div>
            <p>
              Pursuing 2023–2027 B.Tech in Artificial Intelligence and Data
              Science, focusing on DSA, Machine Learning, Computer Vision, and
              full-stack web development.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Certifications &amp; Achievements</h4>
                <h5>IBM • Infosys • Google Cloud • DeepLearning.AI</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Solved 150+ problems on LeetCode &amp; HackerRank (Python, Java),
              ranked Top 10% in CodeChef college contest &amp; Rank 92 in Unstop
              daily quiz. Certified in Data Analytics (IBM), AI with Python
              (Infosys), Multimodal RAG using Vertex AI (Google Cloud), and
              Generative AI for Everyone (DeepLearning.AI).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
