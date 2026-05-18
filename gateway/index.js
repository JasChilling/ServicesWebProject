const { ApolloServer, gql } = require("apollo-server");
const axios = require("axios");

const typeDefs = gql`
  type Vehicle {
    id: ID
    name: String
  }

  type Incident {
    id: ID
    type: String
    status: String
  }

  type Query {
    vehicles: [Vehicle]
    incidents: [Incident]
  }
`;

const resolvers = {
  Query: {
    vehicles: async () => {
      const res = await axios.get("http://localhost:3002/vehicles");
      return res.data;
    },
    incidents: async () => {
      const res = await axios.get("http://localhost:3003/incidents");
      return res.data;
    }
  }
};

const server = new ApolloServer({ typeDefs, resolvers });

server.listen(4000).then(({ url }) => {
  console.log(`Gateway running at ${url}`);
});