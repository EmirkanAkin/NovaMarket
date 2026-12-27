import { Component } from "react";
import EmptyState from "../ui/EmptyState";

/** Bir sayfa çökerse ya da yeni sürümden sonra eski dosyası bulunamazsa menü ayakta kalır. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.silent) return null;
    return (
      <EmptyState title="Bu sayfa açılamadı" text="Sayfayı yenilemek çoğu zaman yeterli olur.">
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">Yenile</button>
      </EmptyState>
    );
  }
}
