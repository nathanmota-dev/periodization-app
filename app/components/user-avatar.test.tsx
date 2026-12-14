import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AvatarUserProvider, UserAvatar } from "./user-avatar";

function render(image: string | null) {
  return renderToStaticMarkup(
    <AvatarUserProvider user={{ image, initials: "AS" }}>
      <UserAvatar />
    </AvatarUserProvider>,
  );
}

describe("UserAvatar", () => {
  it("shows the Google photo in high resolution over the initials", () => {
    const html = render("https://lh3.googleusercontent.com/a/photo=s96-c");

    expect(html).toContain(
      'src="https://lh3.googleusercontent.com/a/photo=s256-c"',
    );
    expect(html).toContain("AS");
  });

  it("shows only the initials when the user has no photo", () => {
    const html = render(null);

    expect(html).not.toContain("<img");
    expect(html).toContain("AS");
  });
});
