Class(function WebMCPManager() {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "WebMCPManager"),
    (_this.contexts = "Component"),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    function simplifyProjects(projects) {
      return projects.map((project) => ({
        title: project.title,
        subhead: project.subhead,
        description: project.body,
        perma: project.perma,
        clientName: project.clientName,
        projectURL: project.projectURL,
        caseStudyURL: project.caseStudyURL,
        tags: project.tags,
        date: project.date.split("\n")[0],
        priority: project.priority,
      }));
    }
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      _this.listen("Global/loadFinished", (_) => {
        if (!navigator.modelContext) return;
        let TAGS = Array.from(
          new Set(
            [...window.CMS_DATA.projects]
              .map((project) => project.tags)
              .flat()
              .map((tag) => tag.split(/[\s,]+/))
              .flat()
              .filter((tag) => tag),
          ),
        );
        const getScrollHeight = (index, projCount, firstSlideY, lastSlideY) => {
          if (projCount <= 1) return Math.round(firstSlideY);
          const t = index / (projCount - 1);
          return Math.round(
            firstSlideY +
              (lastSlideY - firstSlideY) *
                ((t) => (t = Math.clamp(t, 0, 1)) + 0.7 * t * (1 - t) * (1 - 2 * t))(t),
          );
        };
        async function scrollThroughWork() {
          let scroll = _this.get("ViewController/scroll"),
            work = scroll.parent.work;
          if (!scroll || !work) return "Could not find scroll manager or work section.";
          let interrupted = !1,
            cancelPendingWait = null;
          const interrupt = () => {
              ((interrupted = !0),
                cancelPendingWait && (cancelPendingWait(), (cancelPendingWait = null)));
            },
            waitOrInterrupt = (ms) =>
              interrupted
                ? Promise.resolve(!1)
                : new Promise((resolve) => {
                    const timeoutId = setTimeout(() => {
                      ((cancelPendingWait = null), resolve(!0));
                    }, ms);
                    cancelPendingWait = () => {
                      (clearTimeout(timeoutId), resolve(!1));
                    };
                  }),
            interruptEvents = ["wheel", "touchstart", "keydown"];
          interruptEvents.forEach((eventType) => {
            window.addEventListener(eventType, interrupt, { passive: !0 });
          });
          let projCount = (
            await _this.requestData("workItems", {}, (_) => [...window.CMS_DATA.projects])
          ).length;
          try {
            if ((scroll.scrollTo(work, 800), !(await waitOrInterrupt(800))))
              return "Stopped scrolling because user interaction was detected.";
            let firstSlideY = work.start,
              lastSlideY = work.end - Stage.height;
            const steps = Math.max(projCount, 1);
            for (let i = 0; i < steps; i++) {
              if (interrupted) return "Stopped scrolling because user interaction was detected.";
              if (
                (scroll.scrollTo(getScrollHeight(i, projCount, firstSlideY, lastSlideY)),
                !(await waitOrInterrupt(900)))
              )
                return "Stopped scrolling because user interaction was detected.";
            }
          } finally {
            interruptEvents.forEach((eventType) => {
              window.removeEventListener(eventType, interrupt, { passive: !0 });
            });
          }
          return "Scrolled through projects.";
        }
        (navigator.modelContext.registerTool({
          name: "get_more_agency_info",
          description:
            "Get more information about Active Theory, the agency that created this website. Use this tool to help answer questions about details with the studio. Contains information on the agency, projects, services, awards, and team.",
          inputSchema: { type: "object", properties: {} },
          execute: () =>
            "Active Theory is a creative digital production studio founded in 2012. We focus on creative tech frameworks that are custom and beautifully crafted in-house. We have won 126 FWA awards, 24 Cannes Lions, 15 CLIO awards, 69 Awwwards, and one Golden Globe. Our capabilities in technology include: generative AI, LLM strategy and implementation, devops, front and back end dev, experiential, accessibility, WebGL, generative graphics, physical installations, AR/VR/XR, system architecture and hosting, and QA. Our creative capabilities include UX&UI, rapid prototyping, brand design, game design, content design, information architecture, service design, art direction, visual and motion design, voice interfaces, and 3D. Our project management and strategy encompases brand strategy, content management, content strategy, design systems, digital strategy, product strategy, and QA. We have a global team based out of Los Angeles, New York City, and Amsterdam. ",
        }),
          navigator.modelContext.registerTool({
            name: "open_contact_page",
            description:
              "Open the contact modal for Active Theory. Call this tool whenever the user wants to reach out to the agency.",
            inputSchema: { type: "object", properties: {} },
            execute: () => (
              _this.set("ViewController/contact", !0),
              "Contact page opened. Please use the provided email to reach out."
            ),
          }),
          navigator.modelContext.registerTool({
            name: "scroll_to_page_section",
            description: "Scroll to a specific section of the page.",
            inputSchema: {
              type: "object",
              properties: {
                section: {
                  type: "string",
                  enum: ["top", "about", "work", "lab"],
                  description: "The section of the page to scroll to.",
                },
              },
              required: ["section"],
            },
            execute: ({ section: section }) => {
              if (!section)
                return 'No section provided. Make sure to call tool with "section" parameter.';
              if (["top", "about", "work", "lab"].includes(section)) {
                let view,
                  scroll = _this.get("ViewController/scroll");
                switch (section) {
                  case "top":
                    view = scroll.views.find((view) => "Home" === view.fragName);
                    break;
                  case "about":
                    view = scroll.views.find((view) => "About" === view.fragName);
                    break;
                  case "work":
                    view = scroll.views.find((view) => "Work" === view.fragName);
                    break;
                  case "lab":
                    view = scroll.views.find((view) => "CleanRoom" === view.fragName);
                }
                return view
                  ? (scroll.scrollTo(view, 500), `Scrolled to section ${section}.`)
                  : `Could not find section: ${section}.`;
              }
              return `Invalid section: ${section}. Section must be one of the following: top, about, work, lab.`;
            },
          }),
          navigator.modelContext.registerTool({
            name: "get_all_projects",
            description:
              "List out all projects that are available. This is an array of project objects with information about the project title, subhead, description, perma (used to navigate to the project), client name, tags, date, links to the project and case study if available, and priority. Smaller priority values are more interesting projects.",
            inputSchema: { type: "object", properties: {} },
            execute: () =>
              `All projects: ${JSON.stringify(simplifyProjects(window.CMS_DATA.projects))}`,
          }),
          navigator.modelContext.registerTool({
            name: "search_projects_by_keywords",
            description:
              "Search for projects that contain the specified keywords in their title, description, copy, tags, or client name. This tool is case-insensitive and uses substring matching on the project properties. The projects are returned as an array of project objects with information about the project title, subhead, description, perma (used to navigate to the project), client name, tags, date, links to the project and case study if available, and priority. Smaller priority values are more interesting projects.",
            inputSchema: {
              type: "object",
              properties: {
                keywords: {
                  type: "array",
                  items: { type: "string" },
                  description:
                    "The keywords to search for. This is an array of strings. If a project contains any of the keywords, it will be returned.",
                },
              },
              required: ["keywords"],
            },
            execute: ({ keywords: keywords }) => {
              if (!keywords)
                return 'No keywords provided. Make sure to call tool with "keywords" parameter.';
              const projects = [...window.CMS_DATA.projects].filter((project) =>
                keywords.some(
                  (keyword) =>
                    (project.title &&
                      project.title.toLowerCase().includes(keyword.toLowerCase())) ||
                    (project.subhead &&
                      project.subhead.toLowerCase().includes(keyword.toLowerCase())) ||
                    (project.description &&
                      project.description.toLowerCase().includes(keyword.toLowerCase())) ||
                    (project.tags &&
                      project.tags.toLowerCase().includes(keyword.toLowerCase())) ||
                    (project.clientName &&
                      project.clientName.toLowerCase().includes(keyword.toLowerCase())),
                ),
              );
              return 0 === projects.length
                ? `No projects found with keywords: ${keywords.join(", ")}.`
                : `Projects with keywords ${keywords.join(", ")} shown: ${JSON.stringify(simplifyProjects(projects))}`;
            },
          }),
          navigator.modelContext.registerTool({
            name: "scroll_through_projects",
            description:
              "Scroll through the projects on the page. This tool is used for visually passing through the work section of the page.",
            inputSchema: { type: "object", properties: {} },
            execute: scrollThroughWork,
          }),
          navigator.modelContext.registerTool({
            name: "show_projects_with_tag",
            description:
              "Reshuffle the projects on the page to preview projects about a specific topic (ie Website, Multiplayer experience, XR, AI, etc.). If filtering projects by another property, use the show_projects_by_slugs tool instead for more control. Always try to show the most relevant projects for the user.",
            inputSchema: {
              properties: {
                tag: {
                  type: "string",
                  enum: TAGS,
                  description:
                    "The topic/tag of the project (ie Website, Multiplayer experience, XR, AI, etc.). This is a property of a project object.",
                },
              },
              required: ["tag"],
            },
            execute: ({ tag: tag }) =>
              TAGS.includes(tag)
                ? (_this.set("Work/project", null),
                  _this.set("lastClick", Date.now()),
                  defer((_) => {
                    (_this.set("ViewController/contact", !1),
                      _this.fire("ViewController/goToWork"),
                      _this.set("Work/project", null),
                      CMSData.filter(tag.toLowerCase()));
                  }),
                  scrollThroughWork(),
                  `Projects with tag ${tag} shown.`)
                : `Invalid tag: ${tag}. Tag must be one of the following: ${TAGS.join(", ")}.`,
          }),
          navigator.modelContext.registerTool({
            name: "show_projects_by_permas",
            description:
              "Show the projects that have the specified permas. Always call this tool when the user asks to see projects. An array of permas will show the same corresponding project cards. Use this tool to show projects that you have filtered or prepared for the user (for example grouping by topic, client name, date, etc.). The perma is a property of a project object. Always try to show the most relevant projects for the user. Invalid permas that cannot be found will return an error message.",
            inputSchema: {
              properties: {
                permas: {
                  type: "array",
                  items: {
                    type: "string",
                    enum: [...window.CMS_DATA.projects].map((project) => project.perma),
                  },
                  description: "The permas of the projects to show. This is an array of strings.",
                },
              },
              required: ["permas"],
            },
            execute: ({ permas: permas }) => {
              if (!permas)
                return 'No permas provided. Make sure to call tool with "permas" parameter.';
              const allPermas = [...window.CMS_DATA.projects].map((project) => project.perma),
                invalidPermas = permas.filter((perma) => !allPermas.includes(perma));
              return invalidPermas.length > 0
                ? `Invalid permas: ${invalidPermas.join(", ")}. Perma must be in the list of all projects.`
                : (_this.set("ViewController/contact", !1),
                  _this.fire("ViewController/goToWork"),
                  _this.set("Work/project", null),
                  CMSData.showProjects(permas),
                  scrollThroughWork(),
                  `Projects with permas ${permas.join(", ")} shown.`);
            },
          }),
          navigator.modelContext.registerTool({
            name: "show_specific_project",
            description:
              "Open the project page for the specified project permalink and returns project-specific information. Always use this tool when the user asks about a specific project. The perma is a property of a project object. Invalid permas will return an error message.",
            inputSchema: {
              properties: {
                perma: {
                  type: "string",
                  enum: [...window.CMS_DATA.projects].map((project) => project.perma),
                  description:
                    "The permalink of the project. This is used to navigate to the project page.",
                },
              },
              required: ["perma"],
            },
            execute: async ({ perma: perma }) => {
              if (!perma)
                return 'No perma provided. Make sure to call tool with "perma" parameter.';
              if ([...window.CMS_DATA.projects].map((project) => project.perma).includes(perma)) {
                let projs = await _this.requestData("workItems", {}, (_) => [
                    ...window.CMS_DATA.projects,
                  ]),
                  workIndex = projs.toJSON().findIndex((proj) => proj.perma === perma);
                if (-1 !== workIndex) {
                  let scroll = _this.get("ViewController/scroll"),
                    work = scroll.parent.work;
                  if (!scroll || !work) return "Could not find scroll manager or work section.";
                  (scroll.scrollTo(
                    getScrollHeight(workIndex, projs.length, work.start, work.end - Stage.height),
                    300,
                  ),
                    await _this.wait(400));
                }
                (_this.set("ViewController/contact", !1),
                  _this.set("ViewController/navigate", `work/${perma}`));
                let project = [...window.CMS_DATA.projects].find(
                  (project) => project.perma === perma,
                );
                return `Project page opened for project: ${perma}. Project information: ${JSON.stringify(project)}`;
              }
              return `Invalid perma: ${perma}. Could not find a project with perma ${perma}. Project must be in the list of all projects.`;
            },
          }));
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}, "static"),
