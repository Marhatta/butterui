"use client";

import { useEffect, useState } from "react";
import { Backdrop } from "./backdrop";
import { pictures } from "./scenes";

/** The scene named after the #, such as /lab/changelog-pictures#dock. */
export default function ChangelogPictures() {
  const [name, setName] = useState("");
  useEffect(() => setName(location.hash.slice(1)), []);
  const picture = pictures[name];

  return (
    <div className="light relative grid h-screen place-items-center pb-60">
      {picture && (
        <>
          <Backdrop {...picture} />
          <div className="relative">
            <picture.Scene />
          </div>
        </>
      )}
    </div>
  );
}
