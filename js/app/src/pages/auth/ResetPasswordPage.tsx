import { useLoaderData } from "react-router";

import { Flex, View } from "@tracer/components";
import { useOwnedPreloadedQuery } from "@tracer/hooks";

import type { resetPasswordLoaderQuery as ResetPasswordLoaderQuery } from "./__generated__/resetPasswordLoaderQuery.graphql";
import { AuthLayout } from "./AuthLayout";
import { TracerLogo } from "./TracerLogo";
import { ResetPasswordForm } from "./ResetPasswordForm";
import type { ResetPasswordLoaderData } from "./resetPasswordLoader";
import { resetPasswordLoaderQuery } from "./resetPasswordLoader";

export function ResetPasswordPage() {
  const loaderData = useLoaderData<ResetPasswordLoaderData>();
  const data = useOwnedPreloadedQuery<ResetPasswordLoaderQuery>({
    query: resetPasswordLoaderQuery,
    queryRef: loaderData.queryRef,
  });
  return (
    <AuthLayout>
      <Flex direction="column" gap="size-200" alignItems="center">
        <View paddingBottom="size-200">
          <TracerLogo />
        </View>
      </Flex>
      <ResetPasswordForm query={data} />
    </AuthLayout>
  );
}
