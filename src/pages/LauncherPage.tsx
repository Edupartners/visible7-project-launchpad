import { LauncherPage as LauncherComponent } from "@/components/LauncherPage";
import { useNavigate } from "react-router-dom";

const LauncherPage = () => {
  const navigate = useNavigate();

  const handleAccessGranted = () => {
    // Veřejná diagnostika: otázky bez registrace, registrace až u podrobného vyhodnocení.
    navigate("/diagnostika-zdarma");
  };

  return <LauncherComponent onAccessGranted={handleAccessGranted} />;
};

export default LauncherPage;
