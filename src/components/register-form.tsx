import { useFormik } from "formik";
import { useState, useMemo } from "react";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { Loader } from "@/components/loader";
import { Button } from "@material-tailwind/react";
import { useAuth } from "@/contexts/auth-context";
import { useNavigate, Link } from "react-router-dom";
interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  referralSource: string;
  referralSourceOther: string;
  captcha: string;
  acceptsTerms: boolean;
}

const REFERRAL_OTHER = "Other";
const REFERRAL_SOURCES = [
  "Instagram",
  "Strava",
  "Facebook",
  "Friend or club member",
  "Saw NRC at a race or event",
  "Joined a group ride or training session",
  "Google or other search engine",
  "Through a sponsor or partner",
  REFERRAL_OTHER,
];

const generateCaptcha = () => {
  const num1 = Math.floor(Math.random() * 10) + 1;
  const num2 = Math.floor(Math.random() * 10) + 1;
  const answer = num1 + num2;
  return { question: `${num1} + ${num2}`, answer };
};

const registerValidationSchema = (captchaAnswer: number) =>
  Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords must match")
      .required("Please confirm your password"),
    firstName: Yup.string()
      .required("First name is required")
      .min(1, "First name is required"),
    lastName: Yup.string()
      .required("Last name is required")
      .min(1, "Last name is required"),
    referralSource: Yup.string()
      .oneOf(REFERRAL_SOURCES, "Please choose an option")
      .required("Please tell us how you heard about us"),
    referralSourceOther: Yup.string().when("referralSource", {
      is: REFERRAL_OTHER,
      then: (schema) => schema.trim().required("Please specify"),
      otherwise: (schema) => schema.notRequired(),
    }),
    captcha: Yup.string()
      .required("Please solve the captcha")
      .test(
        "captcha-match",
        "Incorrect answer. Please try again.",
        (value) => parseInt(value || "0", 10) === captchaAnswer
      ),
    acceptsTerms: Yup.boolean()
      .oneOf(
        [true],
        "You must confirm that you read and agree with Satzung and Beitragsordnung"
      )
      .required(),
  });

export const RegisterSection = () => {
  const [disabled, setDisabled] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [captcha, setCaptcha] = useState(() => generateCaptcha());

  const validationSchema = useMemo(
    () => registerValidationSchema(captcha.answer),
    [captcha.answer]
  );

  const formik = useFormik<RegisterData>({
    initialValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      referralSource: "",
      referralSourceOther: "",
      captcha: "",
      acceptsTerms: false,
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setDisabled(true);
      try {
        const userMetadata = {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          referralSource: values.referralSource,
          ...(values.referralSource === REFERRAL_OTHER
            ? { referralSourceOther: values.referralSourceOther.trim() }
            : {}),
        };

        const { data: authData, error: authError } = await signUp(
          values.email,
          values.password,
          userMetadata
        );

        if (authError) {
          toast.error(authError.message || "Failed to create account");
          setDisabled(false);
          // Regenerate captcha on error
          setCaptcha(generateCaptcha());
          formik.setFieldValue("captcha", "");
          return;
        }

        if (!authData || !authData.user) {
          toast.error("Account creation failed");
          setDisabled(false);
          // Regenerate captcha on error
          setCaptcha(generateCaptcha());
          formik.setFieldValue("captcha", "");
          return;
        }

        // Success - redirect to success page
        navigate("/register/success");
      } catch (err: any) {
        toast.error("An unexpected error occurred");
        console.error(err);
        // Regenerate captcha on error
        setCaptcha(generateCaptcha());
        formik.setFieldValue("captcha", "");
      } finally {
        setDisabled(false);
      }
    },
  });

  return (
    <section className="container mx-auto px-4 py-12 min-h-screen">
      <div className="text-center mb-8">
        <h1 className="mb-4 leter-spacing-1 text-5xl font-bold">
          Join NRC International Team
        </h1>
        <p className="leter-spacing-1 text-xl max-w-3xl mx-auto">
          Create your account to get started
        </p>
        <p className="leter-spacing-1 text-sm text-gray-600 mt-2">
          Already have an account?{" "}
          <Link to="/login" className="text-purple-600 hover:underline">
            Login here
          </Link>
        </p>
      </div>

      <div className="flex justify-center">
        <form
          onSubmit={formik.handleSubmit}
          className="min-w-[300px] md:min-w-[500px] bg-white rounded-lg shadow-lg p-8"
        >
          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="email"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <input
              className={`shadow appearance-none border ${
                formik.errors.email && "border-red-500"
              } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
              id="email"
              type="email"
              name="email"
              placeholder="your.email@example.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.errors.email && (
              <p className="text-red-500 text-xs italic mt-1">
                {formik.errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="password"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <input
                className={`shadow appearance-none border ${
                  formik.errors.password && "border-red-500"
                } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                id="password"
                type="password"
                name="password"
                placeholder="At least 6 characters"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.password && (
                <p className="text-red-500 text-xs italic mt-1">
                  {formik.errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="confirmPassword"
              >
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                className={`shadow appearance-none border ${
                  formik.errors.confirmPassword && "border-red-500"
                } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.confirmPassword && (
                <p className="text-red-500 text-xs italic mt-1">
                  {formik.errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="firstName"
              >
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                className={`shadow appearance-none border ${
                  formik.errors.firstName && "border-red-500"
                } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                id="firstName"
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.firstName && (
                <p className="text-red-500 text-xs italic mt-1">
                  {formik.errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="lastName"
              >
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                className={`shadow appearance-none border ${
                  formik.errors.lastName && "border-red-500"
                } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                id="lastName"
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.lastName && (
                <p className="text-red-500 text-xs italic mt-1">
                  {formik.errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="referralSource"
            >
              How Did You Hear About Us? <span className="text-red-500">*</span>
            </label>
            <select
              className={`shadow border ${
                formik.touched.referralSource &&
                formik.errors.referralSource &&
                "border-red-500"
              } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white`}
              id="referralSource"
              name="referralSource"
              value={formik.values.referralSource}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="" disabled>
                Select an option
              </option>
              {REFERRAL_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
            {formik.touched.referralSource && formik.errors.referralSource && (
              <p className="text-red-500 text-xs italic mt-1">
                {formik.errors.referralSource}
              </p>
            )}
            {formik.values.referralSource === REFERRAL_OTHER && (
              <div className="mt-3">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="referralSourceOther"
                >
                  Please Specify <span className="text-red-500">*</span>
                </label>
                <input
                  className={`shadow appearance-none border ${
                    formik.touched.referralSourceOther &&
                    formik.errors.referralSourceOther &&
                    "border-red-500"
                  } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                  id="referralSourceOther"
                  type="text"
                  name="referralSourceOther"
                  maxLength={200}
                  placeholder="Please specify"
                  value={formik.values.referralSourceOther}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.touched.referralSourceOther &&
                  formik.errors.referralSourceOther && (
                    <p className="text-red-500 text-xs italic mt-1">
                      {formik.errors.referralSourceOther}
                    </p>
                  )}
              </div>
            )}
          </div>

          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="captcha"
            >
              Security Check <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-700 font-semibold">
                    What is {captcha.question}?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCaptcha(generateCaptcha());
                      formik.setFieldValue("captcha", "");
                    }}
                    className="text-purple-600 hover:text-purple-800 text-sm underline"
                    title="Get a new question"
                  >
                    Refresh
                  </button>
                </div>
                <input
                  className={`shadow appearance-none border ${
                    formik.errors.captcha && "border-red-500"
                  } rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                  id="captcha"
                  type="number"
                  name="captcha"
                  placeholder="Enter your answer"
                  value={formik.values.captcha}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
            </div>
            {formik.errors.captcha && (
              <p className="text-red-500 text-xs italic mt-1">
                {formik.errors.captcha}
              </p>
            )}
          </div>

          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-gray-700 font-bold mb-3">
              📋 Required Documents
            </h3>
            <p className="text-gray-600 text-sm mb-3">
              Please download, sign, and keep this document. You'll upload it
              after confirming your email.
            </p>
            <div className="space-y-2">
              <a
                href="/documents/Mitgliedsantrag_NRC.pdf"
                target="_blank"
                download
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline text-sm"
              >
                📄 Mitgliedsantrag (Registration Form)
              </a>
            </div>
          </div>

          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-start gap-3">
              <input
                id="acceptsTerms"
                name="acceptsTerms"
                type="checkbox"
                checked={formik.values.acceptsTerms}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <div>
                <label htmlFor="acceptsTerms" className="text-sm text-gray-700">
                  By accepting this I confirm that I read and agree with{" "}
                  <a
                    href="/documents/Satzung_NRC_eV.pdf"
                    target="_blank"
                    download
                    className="font-medium text-gray-700 underline hover:text-gray-900"
                  >
                    Satzung
                  </a>{" "}
                  and{" "}
                  <a
                    href="/documents/Beitragsordnung.pdf"
                    target="_blank"
                    download
                    className="font-medium text-gray-700 underline hover:text-gray-900"
                  >
                    Beitragsordnung
                  </a>
                  . <span className="text-red-500">*</span>
                </label>
                {formik.touched.acceptsTerms && formik.errors.acceptsTerms && (
                  <p className="text-red-500 text-xs italic mt-2">
                    {formik.errors.acceptsTerms}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <Button
              type="submit"
              style={{ background: "#f06723" }}
              placeholder={""}
              color="gray"
              disabled={disabled}
              className="w-full md:w-auto px-8"
            >
              {disabled ? <Loader /> : "Create Account"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
};
