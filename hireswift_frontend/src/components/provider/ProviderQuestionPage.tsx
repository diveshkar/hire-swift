import React, { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx.tsx";
import { AuthService } from "../../service/authService.ts";
import { AppResponse } from "../../models/Response.ts";
import { CommonContext } from "../../contexts/commonContext.tsx";
import { Spinner } from "../../resuse/spinner.tsx";
import { useTokenContext } from "../../contexts/TokenContext.tsx";
import { Util } from "../../utils/util.ts";

interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
}

const ProviderQuestionPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showErrorMessage, showSuccessMessage } = useMessagePopup();
  const { setSpinnerOpen } = useContext(CommonContext);
  const { setToken } = useTokenContext();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(45);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { state: formData } = location;
  const { providerType } = formData || {};

  useEffect(() => {
    if (!providerType) {
      showErrorMessage("Provider type is required.");
      navigate("/register");
      return;
    }

    // Fetch questions from API
    const fetchQuestions = async () => {
      setSpinnerOpen(true);
      try {
        const response: AppResponse<any> = await AuthService.Questions(providerType);
        if (response.success) {
          showSuccessMessage("Please Shift The Exam For Registration...");
          const data = response.data.map((item: any) => Object.values(item)[0]); // Extract questions
          setQuestions(data);
        } else {
          showErrorMessage("Failed to fetch questions.");
          navigate("/register");
        }
      } catch (error) {
        showErrorMessage("Error fetching questions.");
        navigate("/register");
      } finally {
        setSpinnerOpen(false);
      }
    };

    fetchQuestions();
  }, [providerType, navigate, showErrorMessage]);

  useEffect(() => {
    // Timer for each question
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      handleNextQuestion();
    }
  }, [timer]);

  const handleOptionChange = (option: string) => {
    setSelectedOption(option);
  };

  const extractChoice = (text: string | undefined) => {
    if (!text) return null;
    const cleanText = text.replace(/^Correct answer:\s*/i, "").trim(); // Ensure proper casing
    const match = cleanText.match(/^([A-D])\)?\.?/i); // Allow optional ')' or '.'
    return match ? match[1].toUpperCase() : null;
};

  const handleNextQuestion = async () => {
    const correctChoice = extractChoice(questions[currentQuestionIndex]?.correctAnswer);
    const userChoice = extractChoice(selectedOption ?? undefined);
    console.log({ correctChoice, userChoice });

    if (correctChoice === userChoice) {
      setScore((prev) => prev + 1);
    }

    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimer(45);
    } else {
      finalizeQuiz();
    }
  };

  const finalizeQuiz = async () => {
    if (score >= 4) {
      try {
        setIsSubmitting(true);
        const updateFormData = { ...formData, eligible: true };
        const response = await AuthService.Register(updateFormData);

        if (response.success) {
          showSuccessMessage("Registration successful! Redirecting to dashboard...");
          setToken(response.data.token as string);
          Util.setToken(response.data.token as string);
          navigate("/provider-dashboard");
        } else {
          showErrorMessage(response.message || "Registration failed. Try again.");
          navigate("/register");
        }
      } catch (error) {
        showErrorMessage("An error occurred during registration.");
        navigate("/register");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      showErrorMessage("You failed the eligibility test. Try again.");
      navigate("/register");
    }
  };

  if (!questions.length || isSubmitting) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="bg-white p-6 shadow-lg rounded-xl w-full max-w-lg">
        <h2 className="text-xl font-bold mb-4">
          Question {currentQuestionIndex + 1}/{questions.length}
        </h2>
        <p className="text-gray-700 mb-4">{currentQuestion.question}</p>
        <div className="space-y-2">
          {currentQuestion.options.map((option, index) => (
            <label
              key={index}
              className={`block p-2 border rounded-lg cursor-pointer ${
                selectedOption === option ? "bg-blue-100 border-blue-500" : "border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="option"
                value={option}
                checked={selectedOption === option}
                onChange={() => handleOptionChange(option)}
                className="hidden"
              />
              {option}
            </label>
          ))}
        </div>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-gray-500">Time left: {timer}s</span>
          <button
            onClick={handleNextQuestion}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
            disabled={!selectedOption || isSubmitting}
          >
            {isSubmitting
              ? "Submitting..."
              : currentQuestionIndex + 1 === questions.length
              ? "Submit"
              : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderQuestionPage;
