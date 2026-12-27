import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();

  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 100);
      return () => clearTimeout(timer);
    }
    // Geri tuşunda tarayıcının hatırladığı konum korunur.
    if (navigation !== "POP") window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash, navigation]);

  return null;
}
