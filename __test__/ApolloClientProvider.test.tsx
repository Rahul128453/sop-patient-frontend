import { render, screen } from "@testing-library/react";
import { ApolloProvider } from "@apollo/client";

import ApolloClientProvider from "../ApolloClientProvider";

// Mock Apollo Client
jest.mock("@apollo/client", () => ({
  ApolloProvider: jest.fn(({ children }) => (
    <div data-testid="apollo-provider">{children}</div>
  )),
  ApolloClient: jest.fn().mockImplementation((config) => ({
    config,
    cache: config.cache,
    link: config.link,
  })),
  InMemoryCache: jest.fn().mockImplementation(() => ({
    type: "InMemoryCache",
  })),
  createHttpLink: jest.fn().mockImplementation((config) => ({
    type: "HttpLink",
    uri: config.uri,
    headers: config.headers,
  })),
}));

describe("ApolloClientProvider", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_API_GRAPHQL_URL: "http://localhost:4000/graphql",
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("renders children with Apollo provider", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <ApolloClientProvider token="test-token">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(screen.getByTestId("apollo-provider")).toBeInTheDocument();
    expect(screen.getByText("Test Child")).toBeInTheDocument();
  });

  it("creates Apollo client with token authorization header", () => {
    const ApolloClientMocks = jest.requireMock("@apollo/client");
    const { ApolloClient, createHttpLink } = ApolloClientMocks;
    const TestChild = () => <div>Test Child</div>;

    render(
      <ApolloClientProvider token="test-token">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(createHttpLink).toHaveBeenCalledWith({
      uri: "http://localhost:4000/graphql",
      headers: { Authorization: "Bearer test-token" },
    });

    expect(ApolloClient).toHaveBeenCalledWith({
      link: expect.any(Object),
      cache: expect.any(Object),
    });
  });

  it("creates Apollo client without authorization header when token is null", () => {
    const ApolloClientMocks = jest.requireMock("@apollo/client");
    const { createHttpLink } = ApolloClientMocks;
    const TestChild = () => <div>Test Child</div>;

    render(
      <ApolloClientProvider token={null}>
        <TestChild />
      </ApolloClientProvider>
    );

    expect(createHttpLink).toHaveBeenCalledWith({
      uri: "http://localhost:4000/graphql",
      headers: {},
    });
  });

  it("creates Apollo client without authorization header when token is undefined", () => {
    const ApolloClientMocks = jest.requireMock("@apollo/client");
    const { createHttpLink } = ApolloClientMocks;
    const TestChild = () => <div>Test Child</div>;

    render(
      <ApolloClientProvider>
        <TestChild />
      </ApolloClientProvider>
    );

    expect(createHttpLink).toHaveBeenCalledWith({
      uri: "http://localhost:4000/graphql",
      headers: {},
    });
  });

  it("throws error when NEXT_PUBLIC_API_GRAPHQL_URL is missing", () => {
    delete process.env.NEXT_PUBLIC_API_GRAPHQL_URL;

    const TestChild = () => <div>Test Child</div>;

    expect(() => {
      render(
        <ApolloClientProvider token="test-token">
          <TestChild />
        </ApolloClientProvider>
      );
    }).toThrow("Environment variable is missing");
  });

  it("re-creates client when token changes", () => {
    const ApolloClientMocks = jest.requireMock("@apollo/client");
    const { ApolloClient } = ApolloClientMocks;
    const TestChild = () => <div>Test Child</div>;

    const { rerender } = render(
      <ApolloClientProvider token="token1">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(ApolloClient).toHaveBeenCalledTimes(1);

    rerender(
      <ApolloClientProvider token="token2">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(ApolloClient).toHaveBeenCalledTimes(2);
  });

  it("does not re-create client when token stays the same", () => {
    const ApolloClientMocks = jest.requireMock("@apollo/client");
    const { ApolloClient } = ApolloClientMocks;
    const TestChild = () => <div>Test Child</div>;

    const { rerender } = render(
      <ApolloClientProvider token="same-token">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(ApolloClient).toHaveBeenCalledTimes(1);

    rerender(
      <ApolloClientProvider token="same-token">
        <TestChild />
      </ApolloClientProvider>
    );

    // Should still be called only once due to useMemo
    expect(ApolloClient).toHaveBeenCalledTimes(1);
  });

  it("passes Apollo provider to children", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <ApolloClientProvider token="test-token">
        <TestChild />
      </ApolloClientProvider>
    );

    expect(ApolloProvider).toHaveBeenCalledWith(
      {
        client: expect.any(Object),
        children: expect.any(Object),
      },
      {}
    );
  });
});
