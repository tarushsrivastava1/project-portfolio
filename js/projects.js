// ============================================================
//  YOUR PROJECTS — each one becomes a story on the front page.
//  The first project is the lead story (biggest block).
//
//  headline – the big title of the story
//  deck     – a short sub-headline under it
//  summary  – the opening paragraph shown on the front page
//  tags     – shown as the small label above the headline
//  page     – link to the project's own page in /projects
//  image    – optional screenshot, e.g. "images/my-app.png"
//             ("" shows a printed-dot placeholder)
//  caption  – optional caption under the image
//  size     – "lead" (big), "wide" (two columns), or "normal"
//
//  Page numbers ("Continued on Page 3") are worked out automatically
//  from the order here: the front page is Page 1, the first project Page 2…
// ============================================================

const PROJECTS = [
  {
    headline: "Grasshopper to HabSim Bridge",
    deck: "Transferring variables between two completely unrelated software, in one click.",
    summary: "An ICT Capstone Project developed over several months for a client — a PhD researcher working with NASA to develop lunear habitats. The developed program transfers variables from Grasshopper to MATLAB, where HabSim is run, and to a CSV file. It calls MATLAB to run in the background, so simulations can be run back-to-back, reducing the client's workload significantly, all complete with notifications.",
    tags: ["Python", "Rhino 8", "Grasshopper", "Tkinter", "MATLAB"],
    page: "projects/project-one.html",
    image: "images/full-system.png",
    caption: "Grasshopper blocks of full transfer loop.",
    size: "lead"
  },
  {
    headline: "Automated Minesweeper Bot",
    deck: "A simple bot that detects a Minesweeper window on the screen and solves it automatically.",
    summary: "A project designed to explore OpenCV and detect specific objects on screen, interacting with them to click buttons on a window. Taking screenshots and converting the image data into a usable data format, and solving the Minesweeper board with a custom algorithm designed using the rules a human player would use when playing. ",
    tags: ["Python", "OpenCV", "PyAutoGUI"],
    page: "projects/project-two.html",
    image: "",
    caption: "",
    size: "normal"
  },
  {
    headline: "Feed Forward Neural Network",
    deck: "No libraries, no assistance, just coding math.",
    summary: "How difficult would it be to create a Neural Network in C++? An attempt to recognise handwritten digits without any math or machine learning libraries, like those in Python.",
    tags: ["C++"],
    page: "projects/project-three.html",
    image: "",
    caption: "",
    size: "normal"
  },
  {
    headline: "UNO Card Game in MATLAB",
    deck: "An unorthodox use case of MATLAB, to learn the basics of the language",
    summary: "UNO! built in MATLAB, for a project in a first year university class designed to teach the basics of MATLAB data structures and functions.",
    tags: ["MATLAB"],
    page: "projects/project-four.html",
    image: "images/uno-game.png",
    caption: "UNO being played with 4 players in MATLAB.",
    size: "wide"
  },
  {
    comingSoon: true,
    headline: "More Projects Coming Soon",
    deck: "Watch this space.",
    summary: "New stories are being written. Check back for the next edition.",
    size: "normal"
  }
];
