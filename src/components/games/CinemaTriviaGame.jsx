import { useState } from "react";

const QUESTIONS = [
  {
    question: "Which year was the comedy film 'Aadu' released?",
    options: ["2012", "2015", "2019", "2022"],
    answer: "2015",
  },
  {
    question: "Who directed the sci-fi mystery thriller 'Churuli'?",
    options: ["Lijo Jose Pellissery", "Amal Neerad", "Basil Joseph", "Jeethu Joseph"],
    answer: "Lijo Jose Pellissery",
  },
  {
    question: "Which actor plays the lead role in 'Jailer'?",
    options: ["Kamal Haasan", "Rajinikanth", "Vikram", "Vijay"],
    answer: "Rajinikanth",
  },
  {
    question: "What is the primary genre of 'Pulimurugan'?",
    options: ["Action Adventure", "Sci-Fi Horror", "Romantic Musical", "Documentary"],
    answer: "Action Adventure",
  },
  {
    question: "Who stars as Charlize Theron's immortal squad mate in 'The Old Guard'?",
    options: ["KiKi Layne", "Zendaya", "Florence Pugh", "Ana de Armas"],
    answer: "KiKi Layne",
  },
];

function CinemaTriviaGame({ onRecordScore }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [score, setScore] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const current = QUESTIONS[index];

  const handleSelectOption = (option) => {
    if (selected) return;
    setSelected(option);

    const nextScore = option === current.answer ? score + 100 : score;
    setScore(nextScore);

    setTimeout(() => {
      if (index + 1 < QUESTIONS.length) {
        setIndex((prev) => prev + 1);
        setSelected("");
      } else {
        setIsDone(true);
        if (onRecordScore && nextScore > 0) {
          onRecordScore(nextScore);
        }
      }
    }, 700);
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected("");
    setScore(0);
    setIsDone(false);
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>
          Question {Math.min(index + 1, QUESTIONS.length)}/{QUESTIONS.length}
        </span>
        <span>Score: {score}</span>
        <button type="button" className="mini-game-reset-btn" onClick={handleRestart}>
          Restart
        </button>
      </div>

      {isDone ? (
        <div className="trivia-result">
          <h4>Quiz Complete!</h4>
          <p>
            You scored {score} / {QUESTIONS.length * 100} points.
          </p>
          <button type="button" className="catalog-btn-primary" onClick={handleRestart}>
            Play Again
          </button>
        </div>
      ) : (
        <div className="trivia-card">
          <h4 className="trivia-question">{current.question}</h4>
          <div className="trivia-options">
            {current.options.map((option) => {
              const isCorrect = selected && option === current.answer;
              const isWrong =
                selected && option === selected && option !== current.answer;
              return (
                <button
                  key={option}
                  type="button"
                  className={`trivia-option-btn ${
                    isCorrect ? "correct" : isWrong ? "wrong" : ""
                  }`}
                  onClick={() => handleSelectOption(option)}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CinemaTriviaGame;
