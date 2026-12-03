import { useEffect } from "react";
import { Navigate, Outlet, useLoaderData } from "react-router";
import invariant from "tiny-invariant";

import { AgentContextSync } from "@tracer/agent/context/AgentContextSync";
import { RootUIOperationsRegistration } from "@tracer/agent/uiOperations/RootUIOperationsRegistration";
import { isFullStoryEnabled, setIdentity } from "@tracer/analytics/fullstory";
import { AgentChatRuntimeProvider } from "@tracer/contexts/AgentChatRuntimeContext";
import { AgentProvider } from "@tracer/contexts/AgentContext";
import { ViewerProvider } from "@tracer/contexts/ViewerContext";
import { useOwnedPreloadedQuery } from "@tracer/hooks";
import type { authenticatedRootLoaderQuery } from "@tracer/pages/__generated__/authenticatedRootLoaderQuery.graphql";
import {
  authenticatedRootLoaderQueryNode,
  type AuthenticatedRootLoaderData,
} from "@tracer/pages/authenticatedRootLoader";
import { createRedirectUrlWithReturn } from "@tracer/utils/routingUtils";

import { AppAlerts } from "./AppAlerts";

/**
 * The root of the authenticated application. Note that authentication might be entirely disabled
 */
export function AuthenticatedRoot() {
  const loaderData = useLoaderData<AuthenticatedRootLoaderData>();
  invariant(loaderData, "loaderData is required");
  const data = useOwnedPreloadedQuery<authenticatedRootLoaderQuery>({
    query: authenticatedRootLoaderQueryNode,
    queryRef: loaderData.queryRef,
  });

  // Set analytics if enabled
  useEffect(() => {
    // Double check that there is a viewer and that FullStory is enabled
    if (isFullStoryEnabled() && data.viewer) {
      setIdentity({
        uid: data.viewer.id,
        displayName: data.viewer.username,
        email: data.viewer.email,
      });
    }
  }, [data.viewer]);

  if (data.viewer?.passwordNeedsReset) {
    return (
      <Navigate
        to={createRedirectUrlWithReturn({ path: "/reset-password" })}
        replace
      />
    );
  }

  return (
    <ViewerProvider query={data}>
      <AgentProvider agentsConfig={data.agentsConfig}>
        <AgentChatRuntimeProvider>
          <AgentContextSync />
          <RootUIOperationsRegistration />
          <AppAlerts />
          <Outlet />
        </AgentChatRuntimeProvider>
      </AgentProvider>
    </ViewerProvider>
  );
}
