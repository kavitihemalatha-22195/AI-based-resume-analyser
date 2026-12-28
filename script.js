

const resumeFile = document.getElementById("resumeFile");
const fileName = document.getElementById("fileName");
const analyzeBtn = document.getElementById("analyzeBtn");

let resumeContent = "";

if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

// Available skills
const skills = [
    "HTML", "CSS", "JavaScript", "Python",
    "Java", "C++", "React", "Node.js",
    "SQL", "MongoDB", "MySQL", "PHP",
    "Machine Learning", "Artificial Intelligence",
    "Data Analysis", "Excel", "Git", "GitHub",
    "Communication", "Problem Solving",
    "Teamwork", "Leadership", "AWS", "Cloud Computing"
];

// Read uploaded file
resumeFile.addEventListener("change", async function () {
    const file = this.files[0];

    if (!file) return;

    fileName.textContent = "Selected: " + file.name;
    resumeContent = "";

    try {
        if (file.type === "text/plain" ||
            file.name.toLowerCase().endsWith(".txt")) {

            resumeContent = await file.text();

        } else if (
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf")
        ) {

            if (!window.pdfjsLib) {
                throw new Error("PDF library could not load.");
            }

            const buffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({
                data: new Uint8Array(buffer)
            }).promise;

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();

                resumeContent += content.items
                    .map(item => item.str)
                    .join(" ") + "\n";
            }

        } else {
            throw new Error("Please upload a PDF or TXT file.");
        }

        if (!resumeContent.trim()) {
            throw new Error("No readable text found in this file.");
        }

        fileName.textContent = "✅ " + file.name + " uploaded successfully";

    } catch (error) {
        resumeContent = "";
        fileName.textContent = "❌ " + error.message;
    }
});

// Analyze resume
analyzeBtn.addEventListener("click", function () {

    const jobDescription =
        document.getElementById("jobDescription").value.trim();

    if (!resumeContent.trim()) {
        alert("Please upload a valid resume first!");
        return;
    }

    if (!jobDescription) {
        alert("Please enter a job description!");
        return;
    }

    const resume = resumeContent.toLowerCase();
    const job = jobDescription.toLowerCase();

    // Find skills in job description
    const requiredSkills = skills.filter(skill =>
        new RegExp(
            "\\b" + skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b",
            "i"
        ).test(job)
    );

    // Find matched and missing skills
    const matched = requiredSkills.filter(skill =>
        new RegExp(
            "\\b" + skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b",
            "i"
        ).test(resume)
    );

    const missing = requiredSkills.filter(skill =>
        !matched.includes(skill)
    );

    // Calculate score
    const score = requiredSkills.length === 0
        ? 0
        : Math.round((matched.length / requiredSkills.length) * 100);

    // Display score
    document.getElementById("score").textContent = score + "%";

    document.getElementById("scoreMessage").textContent =
        score >= 75 ? "Excellent! Your resume matches well."
        : score >= 50 ? "Good! Some improvements are needed."
        : "Your resume needs improvement.";

    // Display matched skills
    document.getElementById("matchedSkills").innerHTML =
        matched.length
        ? matched.map(skill =>
            `<span class="skill">${skill}</span>`
          ).join("")
        : "No matching skills found.";

    // Display missing skills
    document.getElementById("missingSkills").innerHTML =
        missing.length
        ? missing.map(skill =>
            `<span class="skill missing">${skill}</span>`
          ).join("")
        : "No missing skills found.";

    // Suggestions
    const suggestions = [];

    if (missing.length > 0) {
        suggestions.push(
            "Consider highlighting relevant skills you genuinely possess: " +
            missing.join(", ")
        );
    }

    if (resume.length < 500) {
        suggestions.push(
            "Your resume text appears short. Consider adding education, projects and experience."
        );
    }

    if (!/education|degree|university|college/i.test(resume)) {
        suggestions.push(
            "Consider adding your educational qualifications."
        );
    }

    if (!/project|projects/i.test(resume)) {
        suggestions.push(
            "Add relevant academic or personal projects."
        );
    }

    if (!/experience|internship/i.test(resume)) {
        suggestions.push(
            "Include relevant work experience or internships, if available."
        );
    }

    if (suggestions.length === 0) {
        suggestions.push(
            "Your resume covers the detected skills. Keep your information clear and up to date."
        );
    }

    document.getElementById("suggestions").innerHTML =
        suggestions.map(item => `<li>${item}</li>`).join("");

    // Display resume text safely
    document.getElementById("resumeText").textContent =
        resumeContent;

    // Show results
    document.getElementById("results").style.display = "block";

    document.getElementById("results").scrollIntoView({
        behavior: "smooth"
    });
});

