import { Loading } from "solid-js";
import { Header } from "./header";
import { Router } from "../router/router";

export function App() {
  return (
    <Router>
      {(props) => (
        <div class="page">
          <Header />
          <Loading fallback={<p>Loading...</p>}>{props.children}</Loading>
        </div>
      )}
    </Router>
  );
}
