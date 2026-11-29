"use client";

import { about, blog, display, gallery, person, routes, work } from "@/resources";
import { Fade, Flex, Line, Row, ToggleButton } from "@once-ui-system/core";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./Header.module.scss";
import { ThemeToggle } from "./ThemeToggle";
import { useSwarm } from "./swarm";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string;
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      const timeString = new Intl.DateTimeFormat(locale, options).format(now);
      setCurrentTime(timeString);
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);

    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  return <>{currentTime}</>;
};

export default TimeDisplay;

export const Header = () => {
  const pathname = usePathname() ?? "";
  const { mode, replayBuild, viewFinalDesign } = useSwarm();
  const inBuild = mode === "build";

  return (
    <>
      <Fade s={{ hide: true }} fillWidth position="fixed" height="80" zIndex={9} />
      <Fade
        hide
        s={{ hide: false }}
        fillWidth
        position="fixed"
        bottom="0"
        to="top"
        height="80"
        zIndex={9}
      />
      <Row
        fitHeight
        className={styles.position}
        position="sticky"
        as="header"
        zIndex={9}
        fillWidth
        padding="8"
        horizontal="center"
        data-border="rounded"
        s={{
          position: "fixed",
        }}
      >
        <Row paddingLeft="12" fillWidth vertical="center" textVariant="body-default-s">
          {display.location && (
            <Row s={{ hide: true }}>
              <div data-swarm-piece="pop" style={{ display: "inline-flex" }}>
                {person.location}
              </div>
            </Row>
          )}
        </Row>
        <Row fillWidth horizontal="center">
          <div
            data-swarm-target="nav-pill"
            data-swarm-piece="draw"
            style={{ display: "inline-flex" }}
          >
            <Row
              background="page"
              border="neutral-alpha-weak"
              radius="m-4"
              shadow="l"
              padding="4"
              horizontal="center"
              zIndex={1}
            >
              <Row gap="4" vertical="center" textVariant="body-default-s" suppressHydrationWarning>
                {routes["/"] && (
                  <ToggleButton
                    prefixIcon="home"
                    href="/"
                    selected={pathname === "/"}
                    aria-label="Home"
                  />
                )}
                <Line background="neutral-alpha-medium" vert maxHeight="24" />
                {routes["/about"] && (
                  <>
                    <Row s={{ hide: true }}>
                      <ToggleButton
                        prefixIcon="person"
                        href="/about"
                        label={about.label}
                        selected={pathname === "/about"}
                      />
                    </Row>
                    <Row hide s={{ hide: false }}>
                      <ToggleButton
                        prefixIcon="person"
                        href="/about"
                        selected={pathname === "/about"}
                        aria-label={about.label}
                      />
                    </Row>
                  </>
                )}
                {routes["/work"] && (
                  <>
                    <Row s={{ hide: true }}>
                      <ToggleButton
                        prefixIcon="grid"
                        href="/work"
                        label={work.label}
                        selected={pathname.startsWith("/work")}
                      />
                    </Row>
                    <Row hide s={{ hide: false }}>
                      <ToggleButton
                        prefixIcon="grid"
                        href="/work"
                        selected={pathname.startsWith("/work")}
                        aria-label={work.label}
                      />
                    </Row>
                  </>
                )}
                {routes["/blog"] && (
                  <>
                    <Row s={{ hide: true }}>
                      <ToggleButton
                        prefixIcon="book"
                        href="/blog"
                        label={blog.label}
                        selected={pathname.startsWith("/blog")}
                      />
                    </Row>
                    <Row hide s={{ hide: false }}>
                      <ToggleButton
                        prefixIcon="book"
                        href="/blog"
                        selected={pathname.startsWith("/blog")}
                        aria-label={blog.label}
                      />
                    </Row>
                  </>
                )}
                {routes["/gallery"] && (
                  <>
                    <Row s={{ hide: true }}>
                      <ToggleButton
                        prefixIcon="gallery"
                        href="/gallery"
                        label={gallery.label}
                        selected={pathname.startsWith("/gallery")}
                      />
                    </Row>
                    <Row hide s={{ hide: false }}>
                      <ToggleButton
                        prefixIcon="gallery"
                        href="/gallery"
                        selected={pathname.startsWith("/gallery")}
                        aria-label={gallery.label}
                      />
                    </Row>
                  </>
                )}
                <Line background="neutral-alpha-medium" vert maxHeight="24" />
                <Row s={{ hide: true }}>
                  <ToggleButton
                    prefixIcon="sparkles"
                    label={inBuild ? "Final" : "Replay"}
                    selected={inBuild}
                    onClick={() => (inBuild ? viewFinalDesign() : replayBuild())}
                    aria-label={inBuild ? "View final design" : "Replay Swarm build"}
                  />
                </Row>
                <Row hide s={{ hide: false }}>
                  <ToggleButton
                    prefixIcon="sparkles"
                    selected={inBuild}
                    onClick={() => (inBuild ? viewFinalDesign() : replayBuild())}
                    aria-label={inBuild ? "View final design" : "Replay Swarm build"}
                  />
                </Row>
                {display.themeSwitcher && (
                  <>
                    <Line background="neutral-alpha-medium" vert maxHeight="24" />
                    <ThemeToggle />
                  </>
                )}
              </Row>
            </Row>
          </div>
        </Row>
        <Flex fillWidth horizontal="end" vertical="center">
          <Flex
            paddingRight="12"
            horizontal="end"
            vertical="center"
            textVariant="body-default-s"
            gap="20"
          >
            <Flex s={{ hide: true }}>
              {display.time && (
                <div data-swarm-piece="pop" style={{ display: "inline-flex" }}>
                  <TimeDisplay timeZone={person.location} />
                </div>
              )}
            </Flex>
          </Flex>
        </Flex>
      </Row>
    </>
  );
};
