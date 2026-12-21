import Link from "next/link";

// The sun-and-heart logo with the app name. Clicking it goes to the home page.
export default function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" stroke="#F3B73F" strokeWidth="2.5" />
        <path d="M16 2V5.5M16 26.5V30M2 16H5.5M26.5 16H30" stroke="#115540" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 21.2C16 21.2 11 18.1 11 14.7C11 13.1 12.2 11.9 13.7 11.9C14.7 11.9 15.5 12.4 16 13.2C16.5 12.4 17.3 11.9 18.3 11.9C19.8 11.9 21 13.1 21 14.7C21 18.1 16 21.2 16 21.2Z" fill="#115540" />
      </svg>
      NeedNavigator
    </Link>
  );
}
