"use client";
import { NotFoundView404, ErrorView500 } from "@/components/error-view";

function CommonPage() {
  return (
    <div className="space-y-16">
      <div>
        <h2>404 NOT FOUND VIEW</h2>
        <NotFoundView404
          onContactSupport={() => {
            console.log("contact support");
          }}
        />
      </div>
      <div>
        <h2>500 ERROR VIEW</h2>
        <ErrorView500
          onContactSupport={() => {
            console.log("contact support");
          }}
        />
      </div>
    </div>
  );
}

export default CommonPage;
