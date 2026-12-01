import SignInButton from "@components/auth/SignInButton";
import Icon from "@components/ui/Icon";

export default function SignInPrompt({ message = "Sign in to view and manage your notes" }) {
  return (
    <div className="sign_in_prompt">
      <span className="brand_mark">
        <Icon name="lines" size={16} strokeWidth={2.4} />
      </span>
      <p className="sign_in_prompt_text">{message}</p>
      <SignInButton className="black_btn">Sign in with Google</SignInButton>
    </div>
  );
}
